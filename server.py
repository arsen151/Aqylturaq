import random
import hashlib
import smtplib
from email.mime.text import MIMEText
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from pymongo import MongoClient

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient("mongodb://localhost:27017/")
db = client["aqylturaq"]
users_collection = db["users"]

# 16-ЗНАЧНЫЙ ПАРОЛЬ ПРИЛОЖЕНИЙ GOOGLE:
SMTP_EMAIL = "arsenqwop@gmail.com"
SMTP_PASSWORD = "ppyr gdhk ysjv dwzx"

class RegisterSendCodeRequest(BaseModel):
    email: EmailStr

class RegisterCompleteRequest(BaseModel):
    email: EmailStr
    code: str
    password: str
    full_name: str = "Водитель"

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ForgotPasswordSendCodeRequest(BaseModel):
  email: EmailStr


class ForgotPasswordResetRequest(BaseModel):
  email: EmailStr
  code: str
  new_password: str

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def send_real_email(to_email: str, code: str):
    if SMTP_EMAIL == "твой_email@gmail.com":
        print(f"\n[ВНИМАНИЕ: Укажи SMTP_EMAIL и SMTP_PASSWORD в server.py] Код для {to_email}: {code}\n")
        return

    msg = MIMEText(
        f"Здравствуйте!\n\nВаш код подтверждения для регистрации в AqylTuraq: {code}\n\nНикому не сообщайте этот код."
    )
    msg["Subject"] = f"AqylTuraq — Код подтверждения: {code}"
    msg["From"] = SMTP_EMAIL
    msg["To"] = to_email

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(msg)

# 1. Отправка кода при регистрации
@app.post("/register/send-code")
def register_send_code(data: RegisterSendCodeRequest):
    existing_user = users_collection.find_one({"email": data.email, "is_verified": True})
    if existing_user:
        raise HTTPException(status_code=400, detail="Этот Email уже зарегистрирован. Перейдите во вкладку «Войти».")

    code = str(random.randint(1000, 9999))

    users_collection.update_one(
        {"email": data.email},
        {
            "$set": {
                "email": data.email,
                "otp_code": code,
                "is_verified": False,
                "updated_at": datetime.utcnow()
            },
            "$setOnInsert": {"created_at": datetime.utcnow()}
        },
        upsert=True
    )

    try:
        send_real_email(data.email, code)
    except Exception as e:
        print("Ошибка SMTP:", e)
        raise HTTPException(status_code=500, detail="Ошибка отправки письма. Проверьте настройки Gmail SMTP.")

    return {"message": "Код отправлен на почту"}

# 2. Проверка кода и сохранение нового пароля
@app.post("/register/complete")
def register_complete(data: RegisterCompleteRequest):
    user = users_collection.find_one({"email": data.email})

    if not user or user.get("otp_code") != data.code:
        raise HTTPException(status_code=400, detail="Неверный код из письма")

    if len(data.password) < 4:
        raise HTTPException(status_code=400, detail="Пароль должен быть не короче 4 символов")

    users_collection.update_one(
        {"email": data.email},
        {
            "$set": {
                "full_name": data.full_name,
                "password_hash": hash_password(data.password),
                "is_verified": True,
                "last_login": datetime.utcnow()
            },
            "$unset": {"otp_code": ""}
        }
    )

    return {
        "status": "success",
        "user": {
            "id": str(user["_id"]),
            "email": data.email,
            "full_name": data.full_name
        }
    }

# 3. Обычный вход по Email и паролю
@app.post("/login")
def login(data: LoginRequest):
    user = users_collection.find_one({"email": data.email, "is_verified": True})

    if not user:
        raise HTTPException(status_code=404, detail="Аккаунт не найден. Сначала зарегистрируйтесь.")

    if user.get("password_hash") != hash_password(data.password):
        raise HTTPException(status_code=401, detail="Неверный пароль")

    users_collection.update_one(
        {"email": data.email},
        {"$set": {"last_login": datetime.utcnow()}}
    )

    return {
        "status": "success",
        "user": {
            "id": str(user["_id"]),
            "email": user["email"],
            "full_name": user.get("full_name", "Водитель")
        }
    }

# 4. Отправка кода для сброса пароля
@app.post("/forgot-password/send-code")
def forgot_password_send_code(data: ForgotPasswordSendCodeRequest):
  user = users_collection.find_one({"email": data.email, "is_verified": True})
  if not user:
    raise HTTPException(
        status_code=404, detail="Аккаунт с таким Email не найден."
    )

  code = str(random.randint(1000, 9999))

  users_collection.update_one(
      {"email": data.email},
      {"$set": {"reset_code": code, "updated_at": datetime.utcnow()}},
  )

  try:
    send_real_email(data.email, code)
  except Exception as e:
    print("Ошибка SMTP:", e)
    raise HTTPException(
        status_code=500,
        detail="Ошибка отправки письма. Проверьте настройки Gmail SMTP.",
    )

  return {"message": "Код для сброса пароля отправлен на почту"}


# 5. Проверка кода и установка нового пароля
@app.post("/forgot-password/reset")
def forgot_password_reset(data: ForgotPasswordResetRequest):
  user = users_collection.find_one({"email": data.email, "is_verified": True})

  if not user or user.get("reset_code") != data.code:
    raise HTTPException(status_code=400, detail="Неверный код из письма")

  if len(data.new_password) < 4:
    raise HTTPException(
        status_code=400, detail="Пароль должен быть не короче 4 символов"
    )

  users_collection.update_one(
      {"email": data.email},
      {
          "$set": {
              "password_hash": hash_password(data.new_password),
              "updated_at": datetime.utcnow(),
          },
          "$unset": {"reset_code": ""},
      },
  )

  return {"status": "success", "message": "Пароль успешно изменён"}
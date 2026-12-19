import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ipconfig!
const API_URL = 'http://192.168.100.86:8000';

interface LoginScreenProps {
  onLoginSuccess?: () => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [regStep, setRegStep] = useState<'email' | 'verify'>('email');
  const [forgotStep, setForgotStep] = useState<'email' | 'verify'>('email');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  // ВХОД (если аккаунт уже есть)
  const handleLogin = async () => {
    if (!email.includes('@') || !password) {
      Alert.alert('Ошибка', 'Введите Email и пароль');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Ошибка входа');

      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
      if (onLoginSuccess) onLoginSuccess();
    } catch (error: any) {
      Alert.alert('Ошибка входа', error.message);
    } finally {
      setLoading(false);
    }
  };

  // РЕГИСТРАЦИЯ ШАГ 1: Отправка кода на Gmail
  const handleSendRegCode = async () => {
    if (!email.includes('@')) {
      Alert.alert('Ошибка', 'Введите корректный Email');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/register/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Не удалось отправить код');

      setRegStep('verify');
      Alert.alert('Письмо отправлено', `Проверьте почту ${email}`);
    } catch (error: any) {
      Alert.alert('Ошибка', error.message);
    } finally {
      setLoading(false);
    }
  };

  // РЕГИСТРАЦИЯ ШАГ 2: Проверка кода и установка нового пароля
  const handleCompleteRegister = async () => {
    if (code.length !== 4) {
      Alert.alert('Ошибка', 'Введите 4-значный код из письма');
      return;
    }
    if (password.length < 4) {
      Alert.alert('Ошибка', 'Придумайте пароль (минимум 4 символа)');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/register/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
          password,
          full_name: fullName.trim() || 'Водитель',
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Ошибка регистрации');

      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
      Alert.alert('Успешно', 'Аккаунт создан!');
      if (onLoginSuccess) onLoginSuccess();
    } catch (error: any) {
      Alert.alert('Ошибка', error.message);
    } finally {
      setLoading(false);
    }
  };

  // ВОССТАНОВЛЕНИЕ ПАРОЛЯ ШАГ 1: Отправка кода на Gmail
  const handleSendForgotCode = async () => {
    if (!email.includes('@')) {
      Alert.alert('Ошибка', 'Введите корректный Email');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/forgot-password/send-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Не удалось отправить код');

      setCode('');
      setNewPassword('');
      setForgotStep('verify');
      Alert.alert('Код отправлен', `Проверьте почту ${email}`);
    } catch (error: any) {
      Alert.alert('Ошибка', error.message);
    } finally {
      setLoading(false);
    }
  };

  // ВОССТАНОВЛЕНИЕ ПАРОЛЯ ШАГ 2: Проверка кода и сохранение нового пароля
  const handleResetPassword = async () => {
    if (code.length !== 4) {
      Alert.alert('Ошибка', 'Введите 4-значный код из письма');
      return;
    }
    if (newPassword.length < 4) {
      Alert.alert('Ошибка', 'Новый пароль должен быть не короче 4 символов');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/forgot-password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
          new_password: newPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Не удалось сменить пароль');

      Alert.alert('Готово', 'Новый пароль создан', [
        {
          text: 'Войти',
          onPress: () => {
            setPassword('');
            setNewPassword('');
            setCode('');
            setForgotStep('email');
            setMode('login');
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Ошибка', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <View style={styles.logoBox}>
            <Ionicons name="car-sport" size={42} color="#1E3A8A" />
          </View>
          <Text style={styles.title}>AqylTuraq</Text>
          <Text style={styles.subtitle}>Умный поиск парковочных мест в Алматы</Text>

          {/* Переключатель Войти / Регистрация (скрываем на экране сброса пароля) */}
          {mode !== 'forgot' && (
            <View style={styles.tabs}>
              <TouchableOpacity
                style={[styles.tab, mode === 'login' && styles.activeTab]}
                onPress={() => {
                  setMode('login');
                  setRegStep('email');
                }}
              >
                <Text style={[styles.tabText, mode === 'login' && styles.activeTabText]}>Войти</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.tab, mode === 'register' && styles.activeTab]}
                onPress={() => {
                  setMode('register');
                  setRegStep('email');
                }}
              >
                <Text style={[styles.tabText, mode === 'register' && styles.activeTabText]}>
                  Регистрация
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'login' ? (
            <View style={styles.form}>
              <Text style={styles.label}>Электронная почта</Text>
              <TextInput
                style={styles.input}
                placeholder="example@gmail.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <Text style={styles.label}>Пароль</Text>
              <TextInput
                style={styles.input}
                placeholder="Введите ваш пароль"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Войти в аккаунт</Text>
                )}
              </TouchableOpacity>

              {/* Маленькая кнопка «Забыли пароль?» внизу, как в Instagram / TikTok */}
              <TouchableOpacity
                style={styles.forgotLink}
                onPress={() => {
                  setCode('');
                  setNewPassword('');
                  setForgotStep('email');
                  setMode('forgot');
                }}
              >
                <Text style={styles.forgotLinkText}>Забыли пароль?</Text>
              </TouchableOpacity>
            </View>
          ) : mode === 'forgot' ? (
            <View style={styles.form}>
              <Text style={styles.formTitle}>Восстановление пароля</Text>

              {forgotStep === 'email' ? (
                <>
                  <Text style={styles.formDesc}>
                    Введите Email вашего аккаунта — мы отправим 4-значный код для сброса пароля.
                  </Text>

                  <Text style={styles.label}>Электронная почта</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="example@gmail.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />

                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleSendForgotCode}
                    disabled={loading}
                    activeOpacity={0.85}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text style={styles.buttonText}>Получить код на почту</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.backBtn} onPress={() => setMode('login')}>
                    <Text style={styles.backText}>← Вернуться ко входу</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.infoText}>Код отправлен на {email}</Text>

                  <Text style={styles.label}>4-значный код из письма</Text>
                  <TextInput
                    style={[styles.input, styles.codeInput]}
                    placeholder="0000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={code}
                    onChangeText={setCode}
                  />

                  <Text style={styles.label}>Новый пароль</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Минимум 4 символа"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />

                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleResetPassword}
                    disabled={loading}
                    activeOpacity={0.85}
                  >
                    {loading ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text style={styles.buttonText}>Сохранить новый пароль</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.backBtn} onPress={() => setForgotStep('email')}>
                    <Text style={styles.backText}>← Изменить Email</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : regStep === 'email' ? (
            <View style={styles.form}>
              <Text style={styles.label}>Ваше имя</Text>
              <TextInput
                style={styles.input}
                placeholder="Введите ваше имя"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
              />

              <Text style={styles.label}>Электронная почта (Gmail)</Text>
              <TextInput
                style={styles.input}
                placeholder="example@gmail.com"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleSendRegCode}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Получить код на почту</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.infoText}>Код отправлен на {email}</Text>

              <Text style={styles.label}>4-значный код из письма</Text>
              <TextInput
                style={[styles.input, styles.codeInput]}
                placeholder="0000"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                maxLength={4}
                value={code}
                onChangeText={setCode}
              />

              <Text style={styles.label}>Придумайте новый пароль</Text>
              <TextInput
                style={styles.input}
                placeholder="Минимум 4 символа"
                placeholderTextColor="#94A3B8"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                style={styles.button}
                onPress={handleCompleteRegister}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>Завершить регистрацию</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.backBtn} onPress={() => setRegStep('email')}>
                <Text style={styles.backText}>Назад к вводу Email</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  inner: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoBox: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 6, marginBottom: 24 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  activeTab: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 15, fontWeight: '600', color: '#64748B' },
  activeTabText: { color: '#1E3A8A', fontWeight: '700' },
  form: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 8,
  },
  formDesc: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  infoText: {
    fontSize: 13,
    color: '#16A34A',
    fontWeight: '600',
    marginBottom: 14,
    textAlign: 'center',
  },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 16,
  },
  codeInput: { textAlign: 'center', fontSize: 24, fontWeight: '800', letterSpacing: 8 },
  button: { backgroundColor: '#1E3A8A', padding: 16, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  forgotLink: {
    marginTop: 14,
    alignItems: 'center',
    paddingVertical: 4,
  },
  forgotLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3B82F6',
  },
  backBtn: { marginTop: 14, alignItems: 'center' },
  backText: { color: '#3B82F6', fontSize: 14, fontWeight: '600' },
});
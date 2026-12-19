import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';

const WebViewAny = WebView as any;
const BASE_URL = 'http://192.168.100.86:8080';

type Spot = {
  id: string;
  x: number;
  z: number;
  status: 'free' | 'busy';
};

type Parking = {
  id: string;
  name: string;
  shortName: string;
  zoneCode: string;
  ratePerHour: number;
  latitude: number;
  longitude: number;
  layout: 'mall' | 'tsum' | 'arbat';
  spots: Spot[];
};

const INITIAL_PARKINGS: Parking[] = [
  {
    id: '1',
    name: 'ТРЦ «MEGA Park» (Сейфуллина)',
    shortName: 'MEGA Park',
    zoneCode: 'MEGAP-01',
    ratePerHour: 200,
    latitude: 43.264,
    longitude: 76.9298,
    layout: 'mall',
    spots: [
      { id: 'S1', x: -3, z: -6, status: 'busy' },
      { id: 'S2', x: 1, z: -6, status: 'free' },
      { id: 'S3', x: 5, z: -6, status: 'free' },
      { id: 'S4', x: 1, z: 6, status: 'free' },
      { id: 'S5', x: 5, z: 6, status: 'busy' },
      { id: 'B1', x: 15, z: -6, status: 'free' },
      { id: 'B2', x: 19, z: -6, status: 'free' },
      { id: 'B3', x: 23, z: -6, status: 'busy' },
      { id: 'B4', x: 15, z: 6, status: 'free' },
      { id: 'B5', x: 19, z: 6, status: 'free' },
    ],
  },
  {
    id: '2',
    name: 'ЦУМ (пр. Абылай хана, 62)',
    shortName: 'ЦУМ',
    zoneCode: 'TSUM-07',
    ratePerHour: 150,
    latitude: 43.2618,
    longitude: 76.9426,
    layout: 'tsum',
    spots: [
      { id: 'C1', x: -6, z: -4.2, status: 'busy' },
      { id: 'C2', x: -2, z: -4.2, status: 'free' },
      { id: 'C3', x: 2, z: -4.2, status: 'free' },
      { id: 'C4', x: 6, z: -4.2, status: 'busy' },
      { id: 'C5', x: 10, z: -4.2, status: 'free' },
    ],
  },
  {
    id: '3',
    name: 'Арбат (ул. Жибек Жолы)',
    shortName: 'Арбат',
    zoneCode: 'ARB-12',
    ratePerHour: 100,
    latitude: 43.2624,
    longitude: 76.9482,
    layout: 'arbat',
    spots: [
      { id: 'R1', x: -6, z: 4.2, status: 'free' },
      { id: 'R2', x: -2, z: 4.2, status: 'busy' },
      { id: 'R3', x: 2, z: 4.2, status: 'free' },
      { id: 'R4', x: 6, z: 4.2, status: 'free' },
      { id: 'R5', x: 10, z: 4.2, status: 'busy' },
    ],
  },
  {
    id: '4',
    name: 'Уличная парковка (пр. Абая)',
    shortName: 'Абая',
    zoneCode: 'ABAY-104',
    ratePerHour: 100,
    latitude: 43.2389,
    longitude: 76.9286,
    layout: 'tsum',
    spots: [
      { id: 'P1', x: -4, z: -4.2, status: 'busy' },
      { id: 'P2', x: 0, z: -4.2, status: 'free' },
      { id: 'P3', x: 4, z: -4.2, status: 'free' },
    ],
  },
  {
    id: '5',
    name: 'ТРЦ «Dostyk Plaza»',
    shortName: 'Dostyk Plaza',
    zoneCode: 'DP-302',
    ratePerHour: 200,
    latitude: 43.2333,
    longitude: 76.9567,
    layout: 'mall',
    spots: [
      { id: 'S1', x: -2, z: -6, status: 'free' },
      { id: 'S2', x: 2, z: -6, status: 'busy' },
      { id: 'B1', x: 15, z: -6, status: 'free' },
      { id: 'B2', x: 19, z: -6, status: 'free' },
    ],
  },
  {
    id: '6',
    name: 'ТРЦ «Esentai Mall»',
    shortName: 'Esentai',
    zoneCode: 'EM-405',
    ratePerHour: 300,
    latitude: 43.2185,
    longitude: 76.9277,
    layout: 'mall',
    spots: [
      { id: 'S1', x: -2, z: -6, status: 'free' },
      { id: 'B1', x: 15, z: -6, status: 'free' },
      { id: 'B2', x: 19, z: -6, status: 'busy' },
    ],
  },
  {
    id: '7',
    name: 'БЦ «Nurly Tau»',
    shortName: 'Nurly Tau',
    zoneCode: 'NT-201',
    ratePerHour: 200,
    latitude: 43.2294,
    longitude: 76.9456,
    layout: 'mall',
    spots: [
      { id: 'S1', x: -2, z: -6, status: 'free' },
      { id: 'B1', x: 15, z: -6, status: 'free' },
      { id: 'B2', x: 19, z: -6, status: 'busy' },
    ],
  },
];

const build3DSceneHTML = (
  spots: Spot[],
  layout: 'mall' | 'tsum' | 'arbat',
  title: string
) => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    body, html { margin: 0; padding: 0; overflow: hidden; background: #0b1120; touch-action: none; }
    canvas { display: block; width: 100vw; height: 100vh; }
    #hud {
      position: fixed; top: 10px; left: 10px; right: 10px;
      display: flex; justify-content: space-between; align-items: center;
      pointer-events: none; font-family: -apple-system, BlinkMacSystemFont, sans-serif;
      gap: 6px;
    }
    .hud-right { display: flex; align-items: center; gap: 6px; pointer-events: auto; }
    .badge {
      background: rgba(11, 17, 32, 0.84); color: #f8fafc; padding: 6px 11px;
      border-radius: 12px; font-size: 11px; font-weight: 700;
      border: 1px solid rgba(148, 163, 184, 0.3);
      backdrop-filter: blur(8px);
    }
    .cam-btn {
      background: rgba(37, 99, 235, 0.85); color: #fff; padding: 6px 10px;
      border-radius: 12px; font-size: 11px; font-weight: 700;
      border: 1px solid rgba(147, 197, 253, 0.55);
      user-select: none; -webkit-user-select: none;
    }
    .cam-btn:active { transform: scale(0.94); }
    #controls {
      position: fixed; bottom: 12px; left: 12px; right: 12px;
      display: flex; justify-content: space-between; align-items: flex-end;
      pointer-events: none;
    }
    .pad { display: flex; gap: 10px; pointer-events: auto; }
    .btn {
      width: 54px; height: 54px; border-radius: 16px;
      background: rgba(15, 23, 42, 0.78); color: #f8fafc;
      border: 1.5px solid rgba(148, 163, 184, 0.45);
      font-size: 20px; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      user-select: none; -webkit-user-select: none;
      backdrop-filter: blur(6px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.35);
    }
    .btn:active { background: #2563eb; border-color: #93c5fd; transform: scale(0.95); }
  </style>
</head>
<body>
  <div id="hud">
    <div class="badge" id="zoneLabel">${title}</div>
    <div class="hud-right">
      <div class="badge" id="spotLabel">Загрузка 3D...</div>
      <div class="cam-btn" id="camToggle">360°</div>
    </div>
  </div>
  <div id="controls">
    <div class="pad">
      <div class="btn" id="left">◀</div>
      <div class="btn" id="right">▶</div>
    </div>
    <div class="pad">
      <div class="btn" id="down">▼</div>
      <div class="btn" id="up">▲</div>
    </div>
  </div>

  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/DRACOLoader.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>
  <script>
    const layout = "${layout}";
    const title = "${title}";
    const BASE_URL = "${BASE_URL}";

    const scene = new THREE.Scene();
    const bgHex = layout === 'mall' ? 0x0b1120 : 0x334155;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.009);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.2, 200);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    document.body.appendChild(renderer.domElement);

    // === 360° КАМЕРА (вращение пальцем + зум двумя пальцами) ===
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 4.2;   // можно приблизить вплотную к Camry
    controls.maxDistance = 36;    // и отдалить на всю парковку
    controls.maxPolarAngle = Math.PI / 2 - 0.06; // не уходит под асфальт
    controls.minPolarAngle = 0.15;

    let followCar = false; // false = свободные 360° вокруг машины, true = авто за спиной
    const camToggle = document.getElementById('camToggle');
    camToggle.addEventListener('click', () => {
      followCar = !followCar;
      camToggle.textContent = followCar ? 'АВТО' : '360°';
      camToggle.style.background = followCar ? 'rgba(22, 163, 74, 0.88)' : 'rgba(37, 99, 235, 0.85)';
    });

    // === ОСВЕЩЕНИЕ (60 FPS без тяжёлых теней) ===
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.0));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(18, 32, 20);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.5);
    rimLight.position.set(-22, 14, -18);
    scene.add(rimLight);

    // === ПРОЦЕДУРНЫЕ ТЕКСТУРЫ ===
    function makeAsphaltTexture(dark) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = dark ? '#182235' : '#2a3548';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4200; i++) {
        const a = Math.random() * 0.11;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + (a * 1.4) + ')';
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(7, 6);
      return tex;
    }

    function makeConcreteTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#263142';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = 'rgba(15,23,42,0.45)';
      ctx.lineWidth = 2;
      for (let y = 0; y <= 256; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
      for (let x = 0; x <= 256; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 1);
      return tex;
    }

    function makeHazardTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#0f172a';
      for (let i = -128; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0);
        ctx.lineTo(i + 144, 128); ctx.lineTo(i + 128, 128);
        ctx.closePath(); ctx.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(4, 1);
      return tex;
    }

    function createSign(text, bgColor, textColor, width, height, borderColor) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bgColor || '#0f172a';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = borderColor || '#38bdf8';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
      ctx.fillStyle = textColor || '#ffffff';
      ctx.font = 'bold 42px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, c.width / 2, c.height / 2);
      const tex = new THREE.CanvasTexture(c);
      return new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
    }

    const streetAsphalt = new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(false), roughness: 0.86, metalness: 0.04 });
    const ugAsphalt = new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(true), roughness: 0.72, metalness: 0.12 });
    const concreteMat = new THREE.MeshStandardMaterial({ map: makeConcreteTexture(), roughness: 0.88 });
    const hazardMat = new THREE.MeshBasicMaterial({ map: makeHazardTexture() });

    const entryArms = [];
    let ugDoorLeft = null;
    let ugDoorRight = null;

    if (layout === 'mall') {
      // === 1. УЛИЧНАЯ ПАРКОВКА (строго от x = -23 до x = 9.2 — БЕЗ ПЕРЕКРЫТИЯ с подземкой!) ===
      const streetFloor = new THREE.Mesh(new THREE.PlaneGeometry(32.2, 28), streetAsphalt);
      streetFloor.rotation.x = -Math.PI / 2;
      streetFloor.position.set(-6.9, 0.0, 0);
      scene.add(streetFloor);

      // Бордюры
      const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
      [-13.8, 13.8].forEach(cz => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(32.2, 0.25, 0.5), curbMat);
        curb.position.set(-6.9, 0.125, cz);
        scene.add(curb);
      });

      // Пунктирная разметка дороги (приподнята на 0.015, чтобы не мерцала)
      for (let rx = -18; rx <= 6; rx += 3.2) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(1.6, 0.22),
          new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
        );
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(rx, 0.015, 0);
        scene.add(dash);
      }

      // === 2. ПОДЗЕМНЫЙ ПАРКИНГ -1 (строго от x = 9.2 до x = 33.2 — ЧЁТКИЙ СТЫК) ===
      const ugFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 28), ugAsphalt);
      ugFloor.rotation.x = -Math.PI / 2;
      ugFloor.position.set(21.2, 0.0, 0);
      scene.add(ugFloor);

      // Металлический порог-переход ровно на стыке x = 9.2 (скрывает шов)
      const threshold = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.025, 8.6),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4 })
      );
      threshold.position.set(9.2, 0.012, 0);
      scene.add(threshold);

      // === 3. ЗДАНИЕ ТРЦ ===
      const mallBuilding = new THREE.Mesh(
        new THREE.BoxGeometry(26, 9, 5),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.2 })
      );
      mallBuilding.position.set(-2, 4.5, -15.5);
      scene.add(mallBuilding);

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(26.4, 0.35, 1.4),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
      );
      canopy.position.set(-2, 1.9, -12.7);
      scene.add(canopy);

      const winMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, opacity: 0.78, transparent: true });
      for (let wx = -12; wx <= 8; wx += 4) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.6), winMat);
        win.position.set(wx, 4.1, -12.95);
        scene.add(win);
      }

      const mallSign = createSign(title.toUpperCase(), '#1e3a8a', '#ffffff', 13, 2.6, '#60a5fa');
      mallSign.position.set(-2, 7.4, -12.9);
      scene.add(mallSign);

      // Стены подземки
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 0.5), concreteMat);
      backWall.position.set(21.2, 2.6, -13.75);
      scene.add(backWall);

      const frontWall = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 0.5), concreteMat);
      frontWall.position.set(21.2, 0.6, 13.75);
      scene.add(frontWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.2, 28), concreteMat);
      rightWall.position.set(33.0, 2.6, 0);
      scene.add(rightWall);

      // Фасад подземки с воротами
      const leftWallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 9.5), concreteMat);
      leftWallNorth.position.set(9.2, 2.6, -9.0);
      scene.add(leftWallNorth);

      const leftWallSouth = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 9.5), concreteMat);
      leftWallSouth.position.set(9.2, 2.6, 9.0);
      scene.add(leftWallSouth);

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 9.2), concreteMat);
      lintel.position.set(9.2, 4.5, 0);
      scene.add(lintel);

      const hazardBar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 9.2), hazardMat);
      hazardBar.position.set(9.1, 3.8, 0);
      scene.add(hazardBar);

      const ugSign = createSign('ПОДЗЕМНЫЙ ПАРКИНГ -1', '#0f172a', '#4ade80', 9.0, 1.8, '#22c55e');
      ugSign.rotation.y = -Math.PI / 2;
      ugSign.position.set(8.68, 4.85, 0);
      scene.add(ugSign);

      // Автоматические раздвижные двери
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.25 });
      ugDoorLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 4.2), doorMat);
      ugDoorLeft.position.set(9.2, 1.85, -2.1);
      scene.add(ugDoorLeft);

      ugDoorRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.6, 4.2), doorMat);
      ugDoorRight.position.set(9.2, 1.85, 2.1);
      scene.add(ugDoorRight);

      // Лёгкий полупрозрачный потолок
      const ugCeiling = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 28),
        new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      ugCeiling.rotation.x = Math.PI / 2;
      ugCeiling.position.set(21.2, 5.2, 0);
      scene.add(ugCeiling);

      // Колонны
      [[15, -9], [23, -9], [15, 9], [23, 9]].forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), concreteMat);
        col.position.set(cx, 2.6, cz);
        scene.add(col);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.7, 0.82), hazardMat);
        stripe.position.set(cx, 1.15, cz);
        scene.add(stripe);
      });

      // LED-лампы на потолке
      for (let lx = 13; lx <= 29; lx += 8) {
        [-4, 4].forEach(lz => {
          const lamp = new THREE.Mesh(
            new THREE.BoxGeometry(3.4, 0.12, 0.38),
            new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
          );
          lamp.position.set(lx, 5.1, lz);
          scene.add(lamp);
        });
      }

      // === 4. ШЛАГБАУМЫ ===
      [-5.5, -2.0, 2.0, 5.5].forEach((bz, idx) => {
        const isEntry = idx < 2;
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 1.3, 0.45),
          new THREE.MeshStandardMaterial({ color: isEntry ? 0x16a34a : 0xdc2626, roughness: 0.4 })
        );
        post.position.set(-10, 0.65, bz - 1.1);
        scene.add(post);

        const arm = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.14, 2.8),
          new THREE.MeshBasicMaterial({ color: isEntry ? 0x86efac : 0xfca5a5 })
        );
        arm.position.set(-10, 1.15, bz + 0.1);
        scene.add(arm);
        if (isEntry) entryArms.push(arm);
      });

      const entrySign = createSign('ВЪЕЗД', '#16a34a', '#ffffff', 3.4, 1.0, '#86efac');
      entrySign.rotation.y = -Math.PI / 2;
      entrySign.position.set(-10.1, 2.5, -3.7);
      scene.add(entrySign);

      const exitSign = createSign('ВЫЕЗД', '#dc2626', '#ffffff', 3.4, 1.0, '#fca5a5');
      exitSign.rotation.y = -Math.PI / 2;
      exitSign.position.set(-10.1, 2.5, 3.7);
      scene.add(exitSign);

    } else {
      const road = new THREE.Mesh(new THREE.PlaneGeometry(46, 16), streetAsphalt);
      road.rotation.x = -Math.PI / 2;
      road.position.y = 0.0;
      scene.add(road);

      const sidewalkZ = layout === 'tsum' ? -12 : 12;
      const sidewalk = new THREE.Mesh(
        new THREE.PlaneGeometry(46, 8),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 })
      );
      sidewalk.rotation.x = -Math.PI / 2;
      sidewalk.position.set(0, 0.02, sidewalkZ);
      scene.add(sidewalk);

      const buildingZ = layout === 'tsum' ? -17 : 17;
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(28, 7, 4),
        new THREE.MeshStandardMaterial({ color: layout === 'tsum' ? 0x1e293b : 0x334155, roughness: 0.6 })
      );
      building.position.set(0, 3.5, buildingZ);
      scene.add(building);

      const bSign = createSign(title.toUpperCase(), '#1e3a8a', '#ffffff', 10, 2.2, '#60a5fa');
      bSign.position.set(0, 5.4, layout === 'tsum' ? -14.9 : 14.9);
      if (layout !== 'tsum') bSign.rotation.y = Math.PI;
      scene.add(bSign);
    }

    // === ПАРКОВОЧНЫЕ МЕСТА ===
    const spotsData = ${JSON.stringify(spots)};
    const spotMeshes = {};
    const sw = layout === 'mall' ? 2.6 : 3.2;
    const sd = layout === 'mall' ? 4.4 : 2.3;
    spotsData.forEach(s => {
      const mat = new THREE.MeshStandardMaterial({
        color: s.status === 'busy' ? 0xef4444 : 0x22c55e,
        emissive: s.status === 'busy' ? 0x7f1d1d : 0x14532d,
        emissiveIntensity: 0.35,
        transparent: true, opacity: 0.72, roughness: 0.6
      });
      const pad = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.05, sd), mat);
      pad.position.set(s.x, 0.045, s.z);
      scene.add(pad);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(sw + 0.08, 0.06, sd + 0.08)),
        new THREE.LineBasicMaterial({ color: 0xf8fafc })
      );
      edges.position.copy(pad.position);
      scene.add(edges);

      spotMeshes[s.id] = { mesh: pad, data: s };
    });

    // === МАШИНА (Camry V80) ===
    const car = new THREE.Group();
    const fallbackCar = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.7, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.6, roughness: 0.3 })
    );
    body.position.y = 0.55;
    fallbackCar.add(body);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.5, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    cabin.position.set(-0.2, 1.1, 0);
    fallbackCar.add(cabin);
    car.add(fallbackCar);

    // Фары спереди
    [-0.55, 0.55].forEach(hz => {
      const beam = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 0.9),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.15, side: THREE.DoubleSide })
      );
      beam.rotation.x = -Math.PI / 2;
      beam.position.set(3.2, 0.07, hz);
      car.add(beam);
    });

    car.position.set(layout === 'mall' ? -16 : -14, 0, layout === 'mall' ? -2.0 : 0);
    scene.add(car);

    // Стартовая позиция камеры
    camera.position.set(car.position.x - 9, 6.2, car.position.z + 6);
    controls.target.set(car.position.x, 0.8, car.position.z);
    controls.update();

    const gltfLoader = new THREE.GLTFLoader();
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      BASE_URL + '/car.glb',
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 3.2 / (Math.max(size.x, size.y, size.z) || 1);
        model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= scaledBox.min.y - 0.02;
        model.rotation.y = Math.PI;

        car.remove(fallbackCar);
        car.add(model);
        document.getElementById('spotLabel').textContent = 'Крути 360° • жми ▲';
      },
      undefined,
      (err) => {
        document.getElementById('spotLabel').textContent = 'ERR car: ' + (err?.message || 'fail');
      }
    );

    // === УПРАВЛЕНИЕ ===
    const input = { up: false, down: false, left: false, right: false };
    function bindBtn(id, key) {
      const el = document.getElementById(id);
      el.addEventListener('touchstart', (e) => { e.preventDefault(); input[key] = true; });
      el.addEventListener('touchend', (e) => { e.preventDefault(); input[key] = false; });
      el.addEventListener('mousedown', () => input[key] = true);
      el.addEventListener('mouseup', () => input[key] = false);
      el.addEventListener('mouseleave', () => input[key] = false);
    }
    bindBtn('up', 'up'); bindBtn('down', 'down'); bindBtn('left', 'left'); bindBtn('right', 'right');

    let speed = 0, angle = 0, currentHovered = null;
    const spotLabel = document.getElementById('spotLabel');
    const zoneLabel = document.getElementById('zoneLabel');
    const prevCarPos = car.position.clone();

    function animate() {
      requestAnimationFrame(animate);
      if (input.up) speed = Math.min(0.22, speed + 0.014);
      else if (input.down) speed = Math.max(-0.14, speed - 0.014);
      else speed *= 0.92;

      if (Math.abs(speed) > 0.005) {
        const dir = speed > 0 ? 1 : -1;
        if (input.left) angle += 0.045 * dir;
        if (input.right) angle -= 0.045 * dir;
      }

      car.rotation.y = angle;
      car.position.x = Math.max(-19, Math.min(30, car.position.x + Math.cos(angle) * speed));
      car.position.z = Math.max(-11, Math.min(11, car.position.z - Math.sin(angle) * speed));

      // Двигаем камеру вместе с машиной, не сбивая угол 360°
      const dx = car.position.x - prevCarPos.x;
      const dz = car.position.z - prevCarPos.z;
      camera.position.x += dx;
      camera.position.z += dz;
      controls.target.set(car.position.x, 0.8, car.position.z);
      prevCarPos.copy(car.position);

      if (followCar) {
        const desiredX = car.position.x - Math.cos(angle) * 8.5;
        const desiredZ = car.position.z + Math.sin(angle) * 8.5;
        camera.position.lerp(new THREE.Vector3(desiredX, 5.2, desiredZ), 0.1);
      }

      controls.update();

      if (layout === 'mall') {
        const nearGate = car.position.x > -15 && car.position.x < -7;
        entryArms.forEach(arm => { arm.rotation.x += ((nearGate ? -1.1 : 0) - arm.rotation.x) * 0.1; });

        const nearUgDoor = car.position.x > 4 && car.position.x < 14;
        if (ugDoorLeft && ugDoorRight) {
          ugDoorLeft.position.z += ((nearUgDoor ? -5.8 : -2.1) - ugDoorLeft.position.z) * 0.08;
          ugDoorRight.position.z += ((nearUgDoor ? 5.8 : 2.1) - ugDoorRight.position.z) * 0.08;
        }

        if (car.position.x < -10) zoneLabel.textContent = 'Въезд • 4 шлагбаума';
        else if (car.position.x < 9.2) zoneLabel.textContent = 'Уличная парковка';
        else zoneLabel.textContent = 'Подземный паркинг -1';
      }

      let found = null;
      for (const id in spotMeshes) {
        const item = spotMeshes[id];
        if (item.data.status === 'busy') {
          item.mesh.material.color.setHex(0xef4444);
          item.mesh.material.emissive.setHex(0x7f1d1d);
          continue;
        }
        const dist = Math.hypot(car.position.x - item.data.x, car.position.z - item.data.z);
        if (dist < 2.2) {
          found = id;
          item.mesh.material.color.setHex(0xeab308);
          item.mesh.material.emissive.setHex(0x713f12);
        } else {
          item.mesh.material.color.setHex(0x22c55e);
          item.mesh.material.emissive.setHex(0x14532d);
        }
      }

      if (found !== currentHovered) {
        currentHovered = found;
        spotLabel.textContent = found ? ('Место ' + found + ' — оплатите') : 'Крути 360° • жми ▲';
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ hoveredSpotId: found }));
      }
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>
`;
export default function ExploreScreen() {
  const { parkingId } = useLocalSearchParams<{ parkingId?: string }>();
  const mapRef = useRef<MapView | null>(null);
  const webViewRef = useRef<WebView | null>(null);

  const [parkings, setParkings] = useState<Parking[]>(INITIAL_PARKINGS);
  const [selectedId, setSelectedId] = useState<string>('1');
  const [hoveredSpotId, setHoveredSpotId] = useState<string | null>(null);

  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [routeCoords, setRouteCoords] = useState<{ latitude: number; longitude: number }[]>([]);
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: string; durationMin: number } | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const [payModalVisible, setPayModalVisible] = useState(false);
  const [plateNumber, setPlateNumber] = useState('055OQA05');
  const [hours, setHours] = useState(1);

  const selectedParking = parkings.find((p) => p.id === selectedId) || parkings[0];
  const freeSpotsCount = selectedParking.spots.filter(
    (s) => s.status === 'free' && s.id !== hoveredSpotId
  ).length;

  const selectParkingAndFocus = (p: Parking) => {
    setSelectedId(p.id);
    setHoveredSpotId(null);
    setRouteCoords([]);
    setRouteInfo(null);
    mapRef.current?.animateToRegion(
      {
        latitude: p.latitude,
        longitude: p.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      500
    );
  };

  useEffect(() => {
    if (parkingId) {
      const found = parkings.find((p) => p.id === parkingId);
      if (found) {
        selectParkingAndFocus(found);
        buildRoute(found);
      }
    }
  }, [parkingId]);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserCoords({ latitude: current.coords.latitude, longitude: current.coords.longitude });

      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10 },
        (loc) => {
          setUserCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
        }
      );
    })();
    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  const buildRoute = async (target = selectedParking) => {
    try {
      setLoadingRoute(true);
      const origin = userCoords || { latitude: 43.238, longitude: 76.8897 };
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${target.longitude},${target.latitude}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coords = route.geometry.coordinates.map(([lon, lat]: [number, number]) => ({
          latitude: lat,
          longitude: lon,
        }));
        setRouteCoords(coords);
        setRouteInfo({
          distanceKm: (route.distance / 1000).toFixed(1),
          durationMin: Math.max(1, Math.round(route.duration / 60)),
        });
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
          animated: true,
        });
      }
    } catch {
      Alert.alert('Ошибка маршрута', 'Проверьте интернет-соединение.');
    } finally {
      setLoadingRoute(false);
    }
  };

  const handlePay = () => {
    if (!plateNumber.trim()) {
      Alert.alert('Ошибка', 'Введите госномер автомобиля');
      return;
    }

    const spotToLock = hoveredSpotId;
    if (spotToLock) {
      setParkings((prev) =>
        prev.map((p) =>
          p.id !== selectedParking.id
            ? p
            : {
                ...p,
                spots: p.spots.map((s) =>
                  s.id === spotToLock ? { ...s, status: 'busy' } : s
                ),
              }
        )
      );
      setHoveredSpotId(null);
    }

    const total = selectedParking.ratePerHour * hours;
    setPayModalVisible(false);
    Alert.alert(
      'Оплата прошла успешно!',
      `Зона: ${selectedParking.zoneCode} (${selectedParking.name})\n${
        spotToLock ? `Место: ${spotToLock} (закреплено за вами)\n` : ''
      }Авто: ${plateNumber.toUpperCase()}\nВремя: ${hours} ч.\nСумма: ${total} ₸`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>3D Парковка • Алматы</Text>
            <Text style={styles.headerSub}>Реальные GLB-модели через GLTFLoader</Text>
          </View>
          <View style={styles.aiBadge}>
            <Text style={styles.aiBadgeText}>{freeSpotsCount} своб.</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {parkings.map((p) => {
            const isSel = p.id === selectedParking.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.parkChip, isSel && styles.parkChipActive]}
                onPress={() => selectParkingAndFocus(p)}
              >
                <Text style={[styles.parkChipText, isSel && { color: '#FFF' }]}>
                  {p.shortName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sceneBox}>
          <WebViewAny
            ref={webViewRef}
            key={`${selectedParking.id}-${selectedParking.spots.filter((s) => s.status === 'busy').length}`}
            originWhitelist={['*']}
            source={{
              html: build3DSceneHTML(
                selectedParking.spots,
                selectedParking.layout,
                selectedParking.shortName
              ),
            }}
            style={styles.webview}
            scrollEnabled={false}
            bounces={false}
            onMessage={(e: any) => {
              try {
                const msg = JSON.parse(e.nativeEvent.data);
                if ('hoveredSpotId' in msg) {
                  setHoveredSpotId(msg.hoveredSpotId);
                }
              } catch {}
            }}
          />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.navButton, { flex: 1 }]}
            onPress={() => buildRoute(selectedParking)}
            disabled={loadingRoute}
          >
            {loadingRoute ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="navigate-circle" size={18} color="#FFF" />
                <Text style={styles.navButtonText}>Маршрут до въезда</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.payButton, { flex: 1 }]}
            onPress={() => setPayModalVisible(true)}
          >
            <Ionicons name="card-outline" size={18} color="#FFF" />
            <Text style={styles.navButtonText}>
              {hoveredSpotId ? `Оплатить ${hoveredSpotId}` : 'Оплатить'}
            </Text>
          </TouchableOpacity>
        </View>

        {routeInfo && (
          <View style={styles.routeDetailsRow}>
            <Text style={styles.detailText}>
              До {selectedParking.shortName}: {routeInfo.distanceKm} км
            </Text>
            <Text style={[styles.detailText, { color: '#16A34A' }]}>
              ~{routeInfo.durationMin} мин в пути
            </Text>
          </View>
        )}

        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_DEFAULT}
            style={styles.map}
            initialRegion={{
              latitude: 43.245,
              longitude: 76.935,
              latitudeDelta: 0.07,
              longitudeDelta: 0.07,
            }}
            showsUserLocation={true}
          >
            {parkings.map((p) => {
              const isSel = p.id === selectedParking.id;
              const free = p.spots.filter((s) => s.status === 'free').length;
              return (
                <Marker
                  key={p.id}
                  coordinate={{ latitude: p.latitude, longitude: p.longitude }}
                  title={p.name}
                  onPress={() => selectParkingAndFocus(p)}
                >
                  <View
                    style={[
                      styles.parkingMarker,
                      isSel && { backgroundColor: '#1E3A8A', transform: [{ scale: 1.15 }] },
                    ]}
                  >
                    <Ionicons name="car" size={13} color="#FFF" />
                    <Text style={styles.markerText}>{free}</Text>
                  </View>
                </Marker>
              );
            })}
            {routeCoords.length > 0 && (
              <Polyline coordinates={routeCoords} strokeColor="#1E3A8A" strokeWidth={5} />
            )}
          </MapView>
        </View>
      </ScrollView>

      <Modal visible={payModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Оплата парковки</Text>
            <Text style={styles.modalSub}>
              {selectedParking.name} • Зона {selectedParking.zoneCode}
              {hoveredSpotId ? ` • Место ${hoveredSpotId}` : ''}
            </Text>

            <Text style={styles.label}>Госномер автомобиля</Text>
            <TextInput
              style={styles.input}
              value={plateNumber}
              onChangeText={setPlateNumber}
              autoCapitalize="characters"
            />

            <Text style={styles.label}>Время стоянки</Text>
            <View style={styles.hoursRow}>
              {[1, 2, 3, 4].map((h) => (
                <TouchableOpacity
                  key={h}
                  style={[styles.hourChip, hours === h && styles.hourChipActive]}
                  onPress={() => setHours(h)}
                >
                  <Text style={[styles.hourText, hours === h && { color: '#FFF' }]}>{h} ч</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.totalText}>
              Итого к оплате: {selectedParking.ratePerHour * hours} ₸
            </Text>

            <TouchableOpacity style={styles.payButton} onPress={handlePay}>
              <Text style={styles.navButtonText}>Подтвердить и оплатить</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setPayModalVisible(false)}>
              <Text style={styles.cancelText}>Отмена</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  scrollContent: { padding: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSub: { fontSize: 12, color: '#64748B', marginTop: 1 },
  aiBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  aiBadgeText: { color: '#16A34A', fontSize: 11, fontWeight: '700' },
  chipsScroll: { gap: 8, paddingBottom: 10 },
  parkChip: { backgroundColor: '#FFF', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  parkChipActive: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  parkChipText: { fontSize: 13, fontWeight: '700', color: '#1E3A8A' },
  sceneBox: {
    height: 340,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#334155',
    position: 'relative',
  },
  webview: { flex: 1, backgroundColor: '#0F172A' },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  navButton: { flexDirection: 'row', backgroundColor: '#1E3A8A', padding: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 6 },
  payButton: { flexDirection: 'row', backgroundColor: '#16A34A', padding: 12, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 6 },
  navButtonText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  routeDetailsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#FFF', padding: 10, borderRadius: 10, marginBottom: 10 },
  detailText: { fontSize: 13, fontWeight: '700', color: '#1E3A8A' },
  mapContainer: { height: 220, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0' },
  map: { width: '100%', height: '100%' },
  parkingMarker: { flexDirection: 'row', backgroundColor: '#16A34A', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 18, alignItems: 'center', gap: 4 },
  markerText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  modalSub: { fontSize: 13, color: '#64748B', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, fontSize: 16, fontWeight: '700', marginBottom: 16 },
  hoursRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  hourChip: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  hourChipActive: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  hourText: { fontSize: 14, fontWeight: '700', color: '#334155' },
  totalText: { fontSize: 16, fontWeight: '800', color: '#0F172A', textAlign: 'center', marginBottom: 16 },
  cancelBtn: { marginTop: 12, alignItems: 'center', padding: 8 },
  cancelText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
});
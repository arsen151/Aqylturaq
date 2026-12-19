import React, { createContext, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoginScreen from './login';

// Создаем общий контекст авторизации для всего приложения
export const AuthContext = createContext<{ logout: () => Promise<void> }>({
  logout: async () => {},
});

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await AsyncStorage.getItem('user_data');
        setIsAuthenticated(!!userData);
      } catch (e) {
        setIsAuthenticated(false);
      } finally {
        setIsReady(true);
      }
    };
    checkAuth();
  }, []);

  // Функция мгновенного выхода
  const logout = async () => {
    await AsyncStorage.removeItem('user_data');
    setIsAuthenticated(false);
  };

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F4F7FB' }}>
        <ActivityIndicator size="large" color="#1E3A8A" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <AuthContext.Provider value={{ logout }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#1E3A8A',
          tabBarInactiveTintColor: '#64748B',
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E2E8F0',
            height: 60,
            paddingBottom: 8,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Главная',
            tabBarIcon: ({ focused }) => (
              <Ionicons name="car-sport" size={24} color={focused ? '#1E3A8A' : '#64748B'} />
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Карта AI',
            tabBarIcon: ({ focused }) => (
              <Ionicons name="map" size={24} color={focused ? '#1E3A8A' : '#64748B'} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Профиль',
            tabBarIcon: ({ focused }) => (
              <Ionicons name="person" size={24} color={focused ? '#1E3A8A' : '#64748B'} />
            ),
          }}
        />
        <Tabs.Screen
          name="login"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </AuthContext.Provider>
  );
}
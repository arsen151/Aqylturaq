import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from './_layout';

export default function ProfileScreen() {
  const { logout } = useContext(AuthContext);
  const [user, setUser] = useState<{ email: string; full_name?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const data = await AsyncStorage.getItem('user_data');
        if (data) {
          setUser(JSON.parse(data));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadUserData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1E3A8A" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Профиль</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatarBox}>
          <Ionicons name="person" size={40} color="#1E3A8A" />
        </View>
        <Text style={styles.name}>{user?.full_name || 'Водитель'}</Text>
        <Text style={styles.email}>{user?.email || 'email@example.com'}</Text>
      </View>

      <View style={styles.menuSection}>
        <View style={styles.menuItem}>
          <Ionicons name="car-outline" size={22} color="#64748B" />
          <Text style={styles.menuText}>Мой автомобиль</Text>
        </View>
        <View style={styles.menuItem}>
          <Ionicons name="shield-checkmark-outline" size={22} color="#16A34A" />
          <Text style={styles.menuText}>Статус аккаунта: Активен</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.8}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  card: { backgroundColor: '#FFF', margin: 20, padding: 24, borderRadius: 20, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  avatarBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#DBEAFE', justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  name: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
  email: { fontSize: 14, color: '#64748B', marginTop: 4 },
  menuSection: { backgroundColor: '#FFF', marginHorizontal: 20, borderRadius: 16, padding: 8, marginBottom: 20 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  menuText: { fontSize: 15, fontWeight: '600', color: '#334155', marginLeft: 12 },
  logoutButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#FEE2E2', marginHorizontal: 20, padding: 16, borderRadius: 14 },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '700', marginLeft: 8 },
});
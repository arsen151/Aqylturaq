import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export const PARKING_DATA = [
  {
    id: '1',
    name: 'ТРЦ «Mega Alma-Ata»',
    type: 'Подземный уровень -1 • Камеры AI',
    freeSpots: 12,
    distance: '450 м • 2 мин',
    price: 'Бесплатно 2 ч',
    category: 'mall',
    zoneCode: 'MEGA-01',
    ratePerHour: 200,
    latitude: 43.2022,
    longitude: 76.8926,
  },
  {
    id: '2',
    name: 'Уличная парковка (пр. Абая)',
    type: 'Вдоль дороги • Сектор B-04',
    freeSpots: 5,
    distance: '850 м • 5 мин',
    price: '100 ₸/час',
    category: 'street',
    zoneCode: 'A-104',
    ratePerHour: 100,
    latitude: 43.2389,
    longitude: 76.9286,
  },
  {
    id: '3',
    name: 'БЦ «Nurly Tau»',
    type: 'Открытая площадка • Камеры AI',
    freeSpots: 28,
    distance: '1.2 км • 7 мин',
    price: '200 ₸/час',
    category: 'mall',
    zoneCode: 'NT-201',
    ratePerHour: 200,
    latitude: 43.2294,
    longitude: 76.9456,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'street' | 'mall'>('all');

  const filteredParkings = PARKING_DATA.filter((item) => {
    if (selectedFilter === 'all') return true;
    return item.category === selectedFilter;
  });

  const openOnMap = (parkingId: string) => {
    router.push({ pathname: '/explore', params: { parkingId } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Верхняя шапка */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoLetter}>A</Text>
            </View>
            <View>
              <Text style={styles.appName}>AqylTuraq</Text>
              <Text style={styles.appSub}>Алматы • AI Мониторинг</Text>
            </View>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Приветствие */}
        <View style={styles.welcomeCard}>
          <View style={styles.botIcon}>
            <Ionicons name="videocam" size={22} color="#1E3A8A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.welcomeTitle}>Камеры AI активны</Text>
            <Text style={styles.welcomeSub}>Сканирование свободных мест в радиусе 1.5 км</Text>
          </View>
        </View>

        {/* Большая круглая кнопка поиска */}
        <View style={styles.scanSection}>
          <TouchableOpacity
            style={styles.outerCircle}
            activeOpacity={0.85}
            onPress={() => openOnMap('1')}
          >
            <View style={styles.innerCircle}>
              <Ionicons name="car-sport" size={32} color="#FFFFFF" />
              <Text style={styles.scanBtnTitle}>НАЙТИ{'\n'}ПАРКОВКУ</Text>
              <Text style={styles.scanBtnSub}>AI анализ потоков</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.scanHint}>Мгновенный поиск свободного места рядом</Text>
        </View>

        {/* Фильтры */}
        <View style={styles.filtersRow}>
          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'all' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('all')}
          >
            <Ionicons name="navigate" size={14} color={selectedFilter === 'all' ? '#FFF' : '#1E3A8A'} />
            <Text style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>
              Ближайшие
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'street' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('street')}
          >
            <Ionicons name="car" size={14} color={selectedFilter === 'street' ? '#FFF' : '#1E3A8A'} />
            <Text style={[styles.filterText, selectedFilter === 'street' && styles.filterTextActive]}>
              Уличные
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, selectedFilter === 'mall' && styles.filterChipActive]}
            onPress={() => setSelectedFilter('mall')}
          >
            <Ionicons name="business" size={14} color={selectedFilter === 'mall' ? '#FFF' : '#1E3A8A'} />
            <Text style={[styles.filterText, selectedFilter === 'mall' && styles.filterTextActive]}>
              ТРЦ и БЦ
            </Text>
          </TouchableOpacity>
        </View>

        {/* Заголовок списка */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Свободные места сейчас</Text>
          <TouchableOpacity onPress={() => router.push('/explore')}>
            <Text style={styles.sectionLink}>Открыть карту →</Text>
          </TouchableOpacity>
        </View>

        {/* Карточки парковок */}
        {filteredParkings.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardIconBox}>
                <Ionicons name="location" size={20} color="#1E3A8A" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSub}>{item.type}</Text>
              </View>
              <View style={styles.spotsBadge}>
                <View style={styles.spotsDot} />
                <Text style={styles.spotsText}>{item.freeSpots} мест</Text>
              </View>
            </View>

            <View style={styles.cardBottom}>
              <Text style={styles.distanceText}>Зона: {item.zoneCode}</Text>
              <Text style={styles.priceText}>{item.price}</Text>
              <TouchableOpacity
                style={styles.routeBtn}
                onPress={() => openOnMap(item.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.routeBtnText}>Маршрут</Text>
                <Ionicons name="arrow-forward" size={14} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* AI Рекомендация */}
        <View style={styles.aiTipCard}>
          <Ionicons name="sparkles" size={20} color="#10B981" />
          <View style={{ flex: 1 }}>
            <Text style={styles.aiTipTitle}>Рекомендация AI алгоритма</Text>
            <Text style={styles.aiTipText}>
              На парковке ТРЦ «Mega» освободится еще 3–4 места в ближайшие 5 минут.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7FB' },
  scrollContent: { padding: 18, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#1E3A8A', justifyContent: 'center', alignItems: 'center' },
  logoLetter: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  appName: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  appSub: { fontSize: 12, color: '#64748B' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 5 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#16A34A' },
  liveText: { color: '#16A34A', fontSize: 11, fontWeight: '700' },
  welcomeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 14, borderRadius: 16, gap: 12, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  botIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  welcomeTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  welcomeSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  scanSection: { alignItems: 'center', marginBottom: 22 },
  outerCircle: { width: 176, height: 176, borderRadius: 88, backgroundColor: '#DBEAFE', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  innerCircle: { width: 148, height: 148, borderRadius: 74, backgroundColor: '#1E3A8A', justifyContent: 'center', alignItems: 'center', padding: 10, shadowColor: '#1E3A8A', shadowOpacity: 0.35, shadowRadius: 12, elevation: 6 },
  scanBtnTitle: { color: '#FFF', fontSize: 15, fontWeight: '800', textAlign: 'center', marginTop: 6 },
  scanBtnSub: { color: '#93C5FD', fontSize: 11, marginTop: 3 },
  scanHint: { fontSize: 12, color: '#64748B' },
  filtersRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  filterChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, gap: 6, borderWidth: 1, borderColor: '#E2E8F0' },
  filterChipActive: { backgroundColor: '#1E3A8A', borderColor: '#1E3A8A' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#1E3A8A' },
  filterTextActive: { color: '#FFF' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  sectionLink: { fontSize: 13, fontWeight: '600', color: '#2563EB' },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 14, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  cardIconBox: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  cardSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  spotsBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 4 },
  spotsDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#16A34A' },
  spotsText: { fontSize: 11, fontWeight: '700', color: '#16A34A' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 10 },
  distanceText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  priceText: { fontSize: 13, fontWeight: '700', color: '#1E3A8A' },
  routeBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E3A8A', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, gap: 5 },
  routeBtnText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
  aiTipCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', padding: 14, borderRadius: 14, gap: 10, marginTop: 6, borderWidth: 1, borderColor: '#A7F3D0' },
  aiTipTitle: { fontSize: 13, fontWeight: '700', color: '#065F46' },
  aiTipText: { fontSize: 12, color: '#047857', marginTop: 2 },
});
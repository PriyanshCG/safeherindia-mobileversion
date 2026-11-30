// Alert History screen — redesigned timeline with summary card, Google Maps links, and pull-to-refresh
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import client from '../api/client';

const C = {
  primary: '#8B4668',
  primaryDark: '#713051',
  secondary: '#C94A7D',
  darkPlum: '#2D1B2E',
  sosRed: '#D62839',
  sosRedBg: '#FFEBEE',
  success: '#2E9E6B',
  successTint: '#E8F8F0',
  successText: '#006C44',
  surface: '#FFFFFF',
  textMuted: '#6A5A60',
  text: '#2D1B2E',
  background: '#FAF5F8',
  softBlush: '#FFF1F3',
  outlineSubtle: '#EDDFE1',
};

// Relative time helper
const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

export default function AlertHistoryScreen({ navigation }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAlerts = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const r = await client.get('/alerts');
      setAlerts(r.data.alerts || []);
    } catch (_) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const fmtDate = (d) => {
    const dt = new Date(d);
    return (
      dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' +
      dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
    );
  };

  const openGoogleMaps = (lat, lng) => {
    if (lat == null || lng == null) return;
    Linking.openURL(`https://maps.google.com/?q=${lat},${lng}`);
  };

  return (
    <View style={styles.container}>
      {/* Gradient header */}
      <LinearGradient colors={[C.primaryDark, C.primary, C.secondary]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Alert History</Text>
          <Text style={styles.headerSub}>Your SOS triggers & recorded GPS logs</Text>
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => loadAlerts(true)}>
          <Ionicons name="refresh" size={20} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator color={C.primary} size="large" />
          <Text style={styles.loadingText}>Loading alert history...</Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadAlerts(true)}
              colors={[C.primary]}
              tintColor={C.primary}
            />
          }
          ListHeaderComponent={
            alerts.length > 0 ? (
              <View style={styles.summaryCard}>
                <View style={styles.summaryIcon}>
                  <Ionicons name="shield-checkmark" size={24} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryTitle}>
                    {alerts.length} SOS {alerts.length === 1 ? 'Alert' : 'Alerts'} Logged
                  </Text>
                  <Text style={styles.summarySub}>
                    Latest trigger: {timeAgo(alerts[0].createdAt)}
                  </Text>
                </View>
                <View style={styles.countPill}>
                  <Text style={styles.countPillText}>{alerts.length}</Text>
                </View>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <Ionicons name="shield-checkmark-outline" size={44} color={C.primary} />
              </View>
              <Text style={styles.emptyTitle}>No SOS alerts yet</Text>
              <Text style={styles.emptySub}>
                You are safe. Any emergency SOS triggers and their GPS coordinates will appear here.
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const hasCoords = item.lat != null && item.lng != null;
            const isLatest = index === 0;
            return (
              <View style={styles.timelineRow}>
                {/* Timeline dot + connector */}
                <View style={styles.timelineCol}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: isLatest ? C.sosRed : C.primary },
                    ]}
                  />
                  {index < alerts.length - 1 && <View style={styles.line} />}
                </View>

                {/* Alert card */}
                <View style={[styles.card, isLatest && styles.latestCard]}>
                  <View style={styles.cardTop}>
                    <View style={styles.dateRow}>
                      <Ionicons name="time-outline" size={14} color={C.primary} />
                      <Text style={styles.cardDate}>{fmtDate(item.createdAt)}</Text>
                    </View>
                    <View style={isLatest ? styles.latestBadge : styles.loggedBadge}>
                      <Text style={isLatest ? styles.latestBadgeText : styles.loggedBadgeText}>
                        {isLatest ? 'Latest' : timeAgo(item.createdAt)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.coordsBox}>
                    <View style={styles.pinCircle}>
                      <Ionicons name="location" size={18} color={C.sosRed} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.coordsLabel}>Recorded GPS Coordinates</Text>
                      <Text style={styles.coordsValue}>
                        {hasCoords
                          ? `${Number(item.lat).toFixed(5)}, ${Number(item.lng).toFixed(5)}`
                          : 'Coordinates unavailable'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.actionsRow}>
                    {hasCoords && (
                      <TouchableOpacity
                        style={styles.mapsBtn}
                        onPress={() => openGoogleMaps(item.lat, item.lng)}
                      >
                        <Ionicons name="map-outline" size={15} color="#fff" />
                        <Text style={styles.mapsBtnText}>Open in Google Maps</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={styles.safeMapBtn}
                      onPress={() => navigation.navigate('MainTabs', { screen: 'Map' })}
                    >
                      <Ionicons name="navigate-outline" size={15} color={C.primary} />
                      <Text style={styles.safeMapBtnText}>Safe Map</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: C.textMuted },
  listContent: { padding: 16, gap: 14, paddingBottom: 40 },

  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
  },
  summaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  summarySub: { fontSize: 12, color: C.textMuted, marginTop: 2 },
  countPill: {
    backgroundColor: C.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countPillText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  emptyCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 32,
    alignItems: 'center',
    gap: 10,
    marginTop: 40,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: C.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  emptySub: { fontSize: 13, color: C.textMuted, textAlign: 'center', lineHeight: 19 },

  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineCol: { alignItems: 'center', paddingTop: 18 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
  line: { flex: 1, width: 2, backgroundColor: C.outlineSubtle, marginTop: 4 },

  card: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
    shadowColor: C.darkPlum,
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  latestCard: { borderColor: 'rgba(214,40,57,0.3)' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  cardDate: { fontSize: 13, fontWeight: '700', color: C.text },
  latestBadge: { backgroundColor: C.sosRedBg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  latestBadgeText: { fontSize: 11, fontWeight: '700', color: C.sosRed },
  loggedBadge: { backgroundColor: C.softBlush, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  loggedBadgeText: { fontSize: 11, fontWeight: '600', color: C.primary },

  coordsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.background,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.sosRedBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coordsLabel: { fontSize: 11, color: C.textMuted },
  coordsValue: { fontSize: 13, fontWeight: '700', color: C.text, marginTop: 2 },

  actionsRow: { flexDirection: 'row', gap: 8 },
  mapsBtn: {
    flex: 1.4,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mapsBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  safeMapBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: C.softBlush,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  safeMapBtnText: { color: C.primary, fontSize: 12, fontWeight: '600' },
});

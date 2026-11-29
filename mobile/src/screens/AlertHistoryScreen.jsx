// Alert History screen — timeline of past SOS alerts matching Stitch design
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import client from '../api/client';
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', sosRed: '#D62839', success: '#2E9E6B',
    successTint: '#C0FFD7', successText: '#006C44', surface: '#FFFFFF',
    textMuted: '#6A5A60', text: '#2D1B2E', background: '#FAF5F8',
    outlineSubtle: '#EDDFE1',
};
// Alert history screen — timeline matching Stitch
export default function AlertHistoryScreen({ navigation }) {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        // Fetch past alerts from backend
        client.get('/alerts').then((r) => setAlerts(r.data.alerts || [])).catch(() => { }).finally(() => setLoading(false));
    }, []);
    // Format date string
    const fmtDate = (d) => {
        const dt = new Date(d);
        return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ', ' + dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    };
    return (<View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Primary gradient header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Alert History</Text>
          <Text style={styles.headerSub}>Past SOS triggers & check-ins</Text>
        </View>
      </View>

      {loading ? (<ActivityIndicator color={C.primary} size="large" style={{ flex: 1 }}/>) : alerts.length === 0 ? (<View style={styles.empty}>
          <Ionicons name="shield-checkmark-outline" size={56} color={C.primary}/>
          <Text style={styles.emptyTitle}>No alerts yet</Text>
          <Text style={styles.emptySub}>Stay safe. Your alert history will appear here.</Text>
        </View>) : (<FlatList data={alerts} keyExtractor={(item) => item._id} contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 48 }} renderItem={({ item, index }) => (<View style={styles.timelineRow}>
              {/* Timeline dot + line */}
              <View style={styles.timelineCol}>
                <View style={[styles.dot, { backgroundColor: index === 0 ? C.sosRed : C.secondary }]}/>
                {index < alerts.length - 1 && <View style={styles.line}/>}
              </View>

              {/* Alert card */}
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardDate}>{fmtDate(item.createdAt)}</Text>
                  <View style={styles.safeBadge}>
                    <Text style={styles.safeBadgeText}>{item.resolved ? 'Marked Safe' : 'Active'}</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  {/* Map placeholder */}
                  <View style={styles.mapThumb}>
                    <Ionicons name="location" size={20} color={C.sosRed} style={{ position: 'absolute', left: '50%', top: '50%' }}/>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.cardAddr}>
                      {item.location?.address ||
                    (item.lat && item.lng ? `${item.lat.toFixed(4)}, ${item.lng.toFixed(4)}` : 'Location recorded')}
                    </Text>
                    <TouchableOpacity style={styles.viewLink} onPress={() => navigation.navigate('MainTabs', { screen: 'Map' })}>
                      <Text style={styles.viewLinkText}>View on map</Text>
                      <Ionicons name="arrow-forward" size={14} color={C.primary}/>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>)}/>)}
    </View>);
}
const styles = StyleSheet.create({
    header: { backgroundColor: C.primaryDark, paddingHorizontal: 20, paddingTop: 52, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.9)' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 40 },
    emptyTitle: { fontSize: 20, fontWeight: '600', color: C.text },
    emptySub: { fontSize: 14, color: C.textMuted, textAlign: 'center' },
    timelineRow: { flexDirection: 'row', gap: 12 },
    timelineCol: { alignItems: 'center', paddingTop: 4 },
    dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#fff' },
    line: { flex: 1, width: 2, backgroundColor: C.outlineSubtle, marginTop: 4 },
    card: { flex: 1, backgroundColor: C.surface, borderRadius: 16, padding: 16, gap: 12, shadowColor: C.darkPlum, shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardDate: { fontSize: 14, fontWeight: '600', color: C.text },
    safeBadge: { backgroundColor: '#C0FFD7', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999 },
    safeBadgeText: { fontSize: 11, fontWeight: '500', color: C.successText },
    cardBody: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    mapThumb: { width: 80, height: 64, borderRadius: 12, backgroundColor: '#EFEBF0', borderWidth: 1, borderColor: C.outlineSubtle, alignItems: 'center', justifyContent: 'center' },
    cardAddr: { fontSize: 12, color: C.text, lineHeight: 18 },
    viewLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    viewLinkText: { fontSize: 12, fontWeight: '600', color: C.primary },
});

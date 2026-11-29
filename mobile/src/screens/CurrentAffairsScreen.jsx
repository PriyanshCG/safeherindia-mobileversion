// Current Affairs screen — live women safety news from Google News RSS feed
import React, { useState, useEffect } from 'react';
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
import apiClient from '../api/client';

const C = {
  primary: '#8B4668',
  primaryDark: '#713051',
  secondary: '#C94A7D',
  darkPlum: '#2D1B2E',
  surface: '#FFFFFF',
  textMuted: '#6A5A60',
  text: '#2D1B2E',
  background: '#FAF5F8',
  softBlush: '#FFF1F3',
  outlineSubtle: '#EDDFE1',
};

// Converts pubDate into a readable "time ago" string
const timeAgo = (dateStr) => {
  if (!dateStr) return 'Recently';
  const diff = Date.now() - new Date(dateStr).getTime();
  if (Number.isNaN(diff) || diff < 0) return 'Recently';
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

export default function CurrentAffairsScreen({ navigation }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Fetch live women safety news from GET /api/news
  const loadNews = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/news');
      setNews(res.data.news || []);
    } catch (e) {
      setError(e?.response?.data?.message || 'Unable to load current affairs. Pull down to retry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[C.primaryDark, C.primary, C.secondary]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Current Affairs</Text>
            <Text style={styles.headerSub}>Women safety news across India</Text>
          </View>
          <TouchableOpacity style={styles.backBtn} onPress={() => loadNews(true)}>
            <Ionicons name="refresh" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {loading && !refreshing ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={styles.loadingText}>Loading latest news...</Text>
        </View>
      ) : (
        <FlatList
          data={news}
          keyExtractor={(item, idx) => item.link || String(idx)}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadNews(true)}
              colors={[C.primary]}
              tintColor={C.primary}
            />
          }
          ListHeaderComponent={
            news.length > 0 ? (
              <View style={styles.sectionHeader}>
                <View style={styles.liveRow}>
                  <View style={styles.liveDot} />
                  <Text style={styles.sectionTitle}>Latest Updates</Text>
                </View>
                <Text style={styles.sectionCount}>{news.length} stories</Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Ionicons name="newspaper-outline" size={42} color={C.primary} />
              <Text style={styles.emptyTitle}>
                {error ? 'Unable to load news' : 'No news available'}
              </Text>
              <Text style={styles.emptyText}>
                {error || 'Pull down to refresh for the latest updates.'}
              </Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => loadNews()}>
                <Text style={styles.retryText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.newsCard}
              activeOpacity={0.85}
              onPress={() => {
                if (item.link && /^https?:\/\//i.test(item.link)) {
                  Linking.openURL(item.link);
                }
              }}
            >
              <View style={styles.newsIconBox}>
                <Ionicons name="newspaper-outline" size={24} color={C.primary} />
              </View>
              <View style={styles.newsBody}>
                <View style={styles.newsMetaRow}>
                  <View style={styles.sourcePill}>
                    <Text style={styles.sourceText} numberOfLines={1}>
                      {item.source || 'Google News'}
                    </Text>
                  </View>
                  <Text style={styles.timeText}>{timeAgo(item.pubDate)}</Text>
                </View>
                <Text style={styles.newsTitle} numberOfLines={3}>
                  {item.title}
                </Text>
                <View style={styles.readMoreRow}>
                  <Text style={styles.readMoreText}>Read full article</Text>
                  <Ionicons name="open-outline" size={13} color={C.secondary} />
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    paddingTop: 52,
    paddingBottom: 18,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 14 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#fff', letterSpacing: -0.25 },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  listContent: { padding: 16, gap: 12, paddingBottom: 40 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.secondary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: C.text },
  sectionCount: { fontSize: 12, color: C.primary, fontWeight: '600' },

  newsCard: {
    flexDirection: 'row',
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
  newsIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  newsBody: { flex: 1, gap: 6 },
  newsMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sourcePill: {
    backgroundColor: C.softBlush,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    maxWidth: '65%',
  },
  sourceText: { fontSize: 11, fontWeight: '700', color: C.primary },
  timeText: { fontSize: 11, color: C.textMuted },
  newsTitle: { fontSize: 15, fontWeight: '600', color: C.text, lineHeight: 21 },
  readMoreRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  readMoreText: { fontSize: 12, fontWeight: '600', color: C.secondary },

  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { fontSize: 13, color: C.textMuted },
  emptyCard: {
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  emptyText: { color: C.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  retryBtn: {
    marginTop: 4,
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});

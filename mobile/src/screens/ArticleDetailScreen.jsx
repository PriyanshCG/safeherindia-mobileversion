// Article Detail screen — displays the selected Wellness Hub guide + YouTube video link
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { WELLNESS_ARTICLES } from './WellnessHubScreen';

const C = {
  primary: '#8B4668',
  secondary: '#C94A7D',
  darkPlum: '#2D1B2E',
  surface: '#FFFFFF',
  textMuted: '#6A5A60',
  text: '#2D1B2E',
  background: '#FAF5F8',
  softBlush: '#FFF1F3',
};

export default function ArticleDetailScreen({ navigation, route }) {
  const articleId = route?.params?.articleId;
  const article =
    WELLNESS_ARTICLES.find((a) => a.id === articleId) || WELLNESS_ARTICLES[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.background }}>
      <View style={styles.hero}>
        <View style={[styles.heroPlaceholder, { backgroundColor: article.color }]}>
          <Ionicons name={article.icon} size={56} color="rgba(255,255,255,0.65)" />
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.category}>
          {article.category} · {article.readTime}
        </Text>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.lead}>{article.lead}</Text>

        <Text style={styles.sectionTitle}>Key Points</Text>
        <View style={styles.techniques}>
          {article.points.map((t) => (
            <View key={t.n} style={styles.techniqueRow}>
              <View style={styles.techNum}>
                <Text style={styles.techNumText}>{t.n}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.techTitle}>{t.title}</Text>
                <Text style={styles.techBody}>{t.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.ytBtn}
          onPress={() => Linking.openURL(article.youtubeUrl)}
        >
          <Ionicons name="logo-youtube" size={22} color="#fff" />
          <Text style={styles.ytBtnText}>Watch Related Video on YouTube</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { position: 'relative', height: 200 },
  heroPlaceholder: {
    width: '100%',
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    padding: 20,
    gap: 16,
    minHeight: 540,
    paddingBottom: 40,
  },
  category: { fontSize: 12, color: C.primary, textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: '700', color: C.text, lineHeight: 30 },
  lead: { fontSize: 14, color: C.textMuted, lineHeight: 21 },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: C.text, letterSpacing: -0.1 },
  techniques: { backgroundColor: C.softBlush, borderRadius: 16, padding: 16, gap: 16 },
  techniqueRow: { flexDirection: 'row', gap: 12 },
  techNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  techNumText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  techTitle: { fontSize: 14, fontWeight: '600', color: C.text },
  techBody: { fontSize: 14, color: C.textMuted, lineHeight: 20 },
  ytBtn: {
    height: 50,
    backgroundColor: '#D62839',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  ytBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});

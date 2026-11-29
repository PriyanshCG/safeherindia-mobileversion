// Wellness Hub screen — Women Safety Guides, Purse Essentials, Travel Safety, Mental Health & YouTube videos
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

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

export const WELLNESS_CATEGORIES = [
  'Self Defence',
  'Travel Safety',
  'Mental Health',
  'Safety Tips',
  'Purse Essentials',
];

export const WELLNESS_ARTICLES = [
  {
    id: 'sd-1',
    category: 'Self Defence',
    title: '5 Self-Defence Moves Every Woman Should Know',
    summary: 'Palm heel strike, wrist release, elbow strike, knee strike, and using your voice.',
    readTime: '4 min read',
    color: '#8B4668',
    icon: 'shield-checkmark-outline',
    youtubeTitle: '5 Basic Self Defense Moves for Women (YouTube)',
    youtubeUrl: 'https://www.youtube.com/results?search_query=5+basic+self+defense+moves+for+women',
    lead: 'Practical self-defence is not about strength—it is about targeting vulnerable areas (eyes, nose, throat, groin, knees) to create space and escape quickly.',
    points: [
      { n: 1, title: 'Palm Heel Strike', body: 'Strike upward toward the nose or chin with the hard base of your open palm—safer for your hand than a closed fist.' },
      { n: 2, title: 'Wrist Grab Release', body: 'Rotate your wrist toward the attacker’s thumb (the weakest gap in any grip) and pull sharply back toward your body.' },
      { n: 3, title: 'Elbow Strike', body: 'If grabbed from behind, drop your weight slightly and drive your elbow forcefully back into the ribs or chin.' },
      { n: 4, title: 'Knee / Shin Kick', body: 'Stomp hard on the instep of the foot or strike the knee/groin to break balance and run toward a crowded, well-lit area.' },
      { n: 5, title: 'Loud Verbal Command', body: 'Shout "BACK OFF!" or "HELP!" loudly to draw bystander attention and startle the attacker.' },
    ],
  },
  {
    id: 'ts-1',
    category: 'Travel Safety',
    title: 'Late-Night Auto & Cab Checklist in Indian Cities',
    summary: 'Verify number plates, share live routes, and keep emergency shortcuts ready.',
    readTime: '3 min read',
    color: '#C94A7D',
    icon: 'car-outline',
    youtubeTitle: 'Cab & Solo Travel Safety Tips for Women (YouTube)',
    youtubeUrl: 'https://www.youtube.com/results?search_query=women+cab+travel+safety+tips+india',
    lead: 'A few quick checks before and during a commute dramatically reduce travel risks, especially after dark.',
    points: [
      { n: 1, title: 'Verify Vehicle & Driver', body: 'Match the license plate, car model, and driver photo in the app before stepping inside. Never enter if they differ.' },
      { n: 2, title: 'Check Child Locks', body: 'Before the cab moves, verify that the rear door opens from the inside and keep a window slightly down if needed.' },
      { n: 3, title: 'Share Live Route', body: 'Send your live trip link to a trusted guardian and keep SafeHer India’s SOS shortcut ready.' },
      { n: 4, title: 'Stay Alert Near Drop-Off', body: 'Avoid getting dropped in isolated lanes; choose a well-lit main road or guarded gate.' },
    ],
  },
  {
    id: 'mh-1',
    category: 'Mental Health',
    title: 'Grounding Exercises After a Stressful Commute',
    summary: 'Calm your nervous system with 4-7-8 breathing and the 5-4-3-2-1 sensory reset.',
    readTime: '5 min read',
    color: '#713051',
    icon: 'heart-outline',
    youtubeTitle: '5-4-3-2-1 Grounding & Breathing Exercise (YouTube)',
    youtubeUrl: 'https://www.youtube.com/results?search_query=5+4+3+2+1+grounding+technique+anxiety',
    lead: 'After an intimidating or stressful experience, your body stays in fight-or-flight mode. Grounding helps you regain calm and clarity.',
    points: [
      { n: 1, title: '4-7-8 Breathing', body: 'Inhale through your nose for 4 seconds, hold for 7 seconds, and exhale slowly for 8 seconds. Repeat 4 times.' },
      { n: 2, title: '5-4-3-2-1 Method', body: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste to anchor yourself in the present.' },
      { n: 3, title: 'Talk to Someone Safe', body: 'Call a trusted friend, family member, or Women Helpline (181 / 1091) rather than bottling up distress.' },
    ],
  },
  {
    id: 'st-1',
    category: 'Safety Tips',
    title: 'Key Things Every Woman Should Keep in Mind',
    summary: 'Situational awareness, trusting your gut instinct, and digital privacy habits.',
    readTime: '4 min read',
    color: '#8B4668',
    icon: 'eye-outline',
    youtubeTitle: 'Situational Awareness & Personal Safety Habits (YouTube)',
    youtubeUrl: 'https://www.youtube.com/results?search_query=situational+awareness+women+safety+tips',
    lead: 'Prevention starts with awareness. Small daily habits help you spot and avoid unsafe situations early.',
    points: [
      { n: 1, title: 'Trust Your Instincts', body: 'If a place, person, or vehicle feels off, leave immediately—never worry about seeming impolite.' },
      { n: 2, title: 'Keep One Ear Free', body: 'In public or at night, avoid noise-canceling headphones at full volume so you can hear footsteps or traffic.' },
      { n: 3, title: 'Avoid Real-Time Check-Ins', body: 'Post photos from cafés, gyms, or solo trips only after you have left the location.' },
      { n: 4, title: 'Know Safe Havens', body: 'Note open pharmacies, police booths, metro stations, and 24/7 shops along your daily route.' },
    ],
  },
  {
    id: 'pe-1',
    category: 'Purse Essentials',
    title: 'What to Always Keep in Your Purse for Safety',
    summary: 'Pepper spray, loud whistle, power bank, personal alarm, and emergency ICE card.',
    readTime: '3 min read',
    color: '#C94A7D',
    icon: 'bag-handle-outline',
    youtubeTitle: 'Everyday Carry Safety Essentials for Women (YouTube)',
    youtubeUrl: 'https://www.youtube.com/results?search_query=women+safety+essentials+in+bag+india',
    lead: 'Keeping a few compact essentials in an easy-to-reach pocket of your handbag can make a critical difference in an emergency.',
    points: [
      { n: 1, title: 'Pepper Spray (Quick-Reach Pocket)', body: 'Keep it in an outer zip pocket—not buried at the bottom—and check the expiry date every 6 months.' },
      { n: 2, title: 'Loud Safety Whistle / Personal Alarm', body: 'A 120dB whistle or pull-pin alarm attracts immediate attention even when your voice gives out.' },
      { n: 3, title: 'Charged Power Bank & Cable', body: 'Ensures your phone never dies during late commutes when you need GPS, SOS, or calls.' },
      { n: 4, title: 'Emergency Cash & ICE Card', body: 'Carry ₹500–₹1000 cash for sudden cab/auto fares plus a small card with your blood group and guardian numbers.' },
      { n: 5, title: 'Mini Torch & Safety Pin', body: 'A small LED keychain torch lights up dark staircases or alleys.' },
    ],
  },
];

export default function WellnessHubScreen({ navigation }) {
  const [selectedCat, setSelectedCat] = useState('Self Defence');
  const [bookmarks, setBookmarks] = useState({ 'sd-1': true });

  const toggleBookmark = (id) => {
    setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filtered = WELLNESS_ARTICLES.filter((a) => a.category === selectedCat);

  return (
    <View style={styles.container}>
      {/* Gradient header */}
      <LinearGradient colors={[C.primaryDark, C.primary, C.secondary]} style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Wellness Hub</Text>
            <Text style={styles.headerSub}>Self-defence, travel, mindset & purse essentials</Text>
          </View>
        </View>

        {/* Category chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {WELLNESS_CATEGORIES.map((c) => {
            const active = selectedCat === c;
            return (
              <TouchableOpacity
                key={c}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCat(c)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </LinearGradient>

      {/* Guides + YouTube Video cards */}
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isSaved = Boolean(bookmarks[item.id]);
          return (
            <View style={{ gap: 12 }}>
              <TouchableOpacity
                style={styles.guideCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('ArticleDetail', { articleId: item.id })}
              >
                <View style={[styles.guideBanner, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={34} color="rgba(255,255,255,0.92)" />
                  <View style={styles.guideBadge}>
                    <Text style={styles.guideBadgeText}>{item.readTime}</Text>
                  </View>
                </View>

                <View style={styles.guideBody}>
                  <View style={styles.guideTop}>
                    <Text style={styles.guideTitle}>{item.title}</Text>
                    <TouchableOpacity onPress={() => toggleBookmark(item.id)}>
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={22}
                        color={isSaved ? C.secondary : C.textMuted}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.guideSummary}>{item.summary}</Text>

                  {/* Preview of top 2 tips */}
                  <View style={styles.previewBox}>
                    {item.points.slice(0, 2).map((p) => (
                      <Text key={p.n} style={styles.previewPoint} numberOfLines={1}>
                        • {p.title}: {p.body}
                      </Text>
                    ))}
                  </View>

                  <View style={styles.readRow}>
                    <Text style={styles.readText}>Read full guide ({item.points.length} tips)</Text>
                    <Ionicons name="chevron-forward" size={16} color={C.primary} />
                  </View>
                </View>
              </TouchableOpacity>

              {/* Related YouTube Video card */}
              <TouchableOpacity
                style={styles.ytCard}
                activeOpacity={0.85}
                onPress={() => Linking.openURL(item.youtubeUrl)}
              >
                <View style={styles.ytIconBox}>
                  <Ionicons name="logo-youtube" size={24} color="#D62839" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ytLabel}>WATCH RELATED VIDEO</Text>
                  <Text style={styles.ytTitle}>{item.youtubeTitle}</Text>
                </View>
                <Ionicons name="open-outline" size={18} color={C.primary} />
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.background },
  header: {
    paddingTop: 52,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    gap: 14,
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
  chips: { paddingHorizontal: 20, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  chipActive: { backgroundColor: '#fff' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  chipTextActive: { color: C.primary },
  listContent: { padding: 16, gap: 16, paddingBottom: 40 },

  guideCard: {
    backgroundColor: C.surface,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.outlineSubtle,
    shadowColor: C.darkPlum,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  guideBanner: {
    height: 100,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guideBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  guideBadgeText: { fontSize: 11, color: '#fff', fontWeight: '600' },
  guideBody: { padding: 16, gap: 10 },
  guideTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  guideTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: C.text, lineHeight: 23 },
  guideSummary: { fontSize: 13, color: C.textMuted, lineHeight: 19 },
  previewBox: { backgroundColor: C.softBlush, borderRadius: 10, padding: 10, gap: 4 },
  previewPoint: { fontSize: 12, color: C.text, fontWeight: '500' },
  readRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  readText: { fontSize: 12, fontWeight: '700', color: C.primary },

  ytCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.outlineSubtle,
  },
  ytIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.softBlush,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ytLabel: { fontSize: 10, fontWeight: '700', color: C.secondary, letterSpacing: 0.6 },
  ytTitle: { fontSize: 13, fontWeight: '600', color: C.text, marginTop: 2 },
});

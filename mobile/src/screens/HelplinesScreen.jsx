// Helplines screen — tap-to-call emergency numbers matching Stitch design
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', sosRed: '#D62839', sosRedTint: '#FFEDEB',
    success: '#2E9E6B', successTint: '#C0FFD7', successText: '#006C44',
    surface: '#FFFFFF', outline: '#D6C1C8', textMuted: '#6A5A60',
    text: '#2D1B2E', background: '#FAF5F8', softBlush: '#FFF1F3',
    primaryTint: '#FFECF1', secTint: '#FFD9E2',
};
const LINES = [
    { number: '112', name: 'National Emergency', icon: 'alert-circle', iconBg: C.sosRedTint, iconColor: C.sosRed, numColor: C.sosRed, btnBg: C.sosRed },
    { number: '1091', name: 'Women Helpline', icon: 'headset', iconBg: C.primaryTint, iconColor: C.primary, numColor: C.primary, btnBg: C.primary },
    { number: '181', name: 'Women Helpline', sub: 'Domestic Abuse Support', icon: 'heart', iconBg: C.secTint, iconColor: C.primary, numColor: C.primary, btnBg: C.primary },
    { number: '100', name: 'Police Control Room', icon: 'shield-checkmark', iconBg: C.successTint, iconColor: C.successText, numColor: C.successText, btnBg: C.primary },
    { number: '1098', name: 'Child Helpline', icon: 'people', iconBg: '#EDF0FF', iconColor: '#2F6FDE', numColor: '#2F6FDE', btnBg: '#2F6FDE' },
    { number: '155261', name: 'Cyber Crime', sub: 'Report online harassment', icon: 'globe', iconBg: '#FFEDE3', iconColor: '#D97706', numColor: '#D97706', btnBg: '#D97706' },
];
// Helplines screen — Stitch-matched card list with one-tap dial
export default function HelplinesScreen({ navigation }) {
    const dial = (n) => Linking.openURL(`tel:${n}`);
    return (<View style={{ flex: 1, backgroundColor: C.background }}>
      {/* Primary gradient header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Emergency Helplines</Text>
          <Text style={styles.headerSub}>Tap any card to dial immediately</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 48 }}>
        {LINES.map((l) => (<TouchableOpacity key={l.number} style={styles.card} onPress={() => dial(l.number)} activeOpacity={0.7}>
            <View style={styles.cardLeft}>
              <View style={[styles.iconWrap, { backgroundColor: l.iconBg }]}>
                <Ionicons name={l.icon} size={26} color={l.iconColor}/>
              </View>
              <View>
                <Text style={[styles.lineNumber, { color: l.numColor }]}>{l.number}</Text>
                <Text style={styles.lineName}>{l.name}</Text>
                {l.sub && <Text style={styles.lineSub}>{l.sub}</Text>}
              </View>
            </View>
            <View style={[styles.callBtn, { backgroundColor: l.btnBg }]}>
              <Ionicons name="call" size={22} color="#fff"/>
            </View>
          </TouchableOpacity>))}
      </ScrollView>
    </View>);
}
const styles = StyleSheet.create({
    header: { backgroundColor: C.primaryDark, paddingHorizontal: 20, paddingTop: 52, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.9)' },
    card: { backgroundColor: C.surface, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, shadowColor: C.darkPlum, shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
    cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    iconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    lineNumber: { fontSize: 24, fontWeight: '700', lineHeight: 28 },
    lineName: { fontSize: 14, fontWeight: '600', color: C.text },
    lineSub: { fontSize: 12, color: C.textMuted },
    callBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';

// Terms of Service and Privacy Policy written honestly for a college-level academic project
export default function LegalScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.noticeBox}>
          <Text style={styles.noticeTitle}>Academic / College Project Notice</Text>
          <Text style={styles.noticeBody}>
            SafeHer India is a college-level student prototype built for educational and
            demonstration purposes. It is NOT a certified emergency service, commercial product, or
            enterprise-grade security platform.
          </Text>
        </View>

        <Text style={[styles.heading, { marginTop: SPACING.md }]}>Terms of Service</Text>
        <Text style={styles.body}>
          By using this prototype application, you acknowledge and agree to the following:
          {'\n\n'}
          • <Text style={styles.bold}>No Emergency Guarantee:</Text> Features such as SOS alerts,
          location sharing, and nearby safe-place maps depend on your phone, internet connection,
          and third-party free APIs, and may fail or be delayed.
          {'\n'}• <Text style={styles.bold}>Always Use Official Helplines:</Text> In any real
          emergency, do not rely solely on this app—immediately dial official emergency numbers such
          as <Text style={styles.bold}>112</Text>, <Text style={styles.bold}>100</Text> (Police),
          or <Text style={styles.bold}>1091</Text> (Women Helpline).
          {'\n'}• <Text style={styles.bold}>As-Is Prototype:</Text> This software is provided
          "as-is" for academic evaluation with no warranties of uptime, accuracy, or security
          certification.
          {'\n'}• <Text style={styles.bold}>Your Responsibility:</Text> Please verify that any
          guardian numbers you enter are accurate and belong to people who consent to receiving test
          or alert messages.
        </Text>

        <Text style={[styles.heading, { marginTop: SPACING.lg }]}>Privacy Policy</Text>
        <Text style={styles.body}>
          Because this is a student project, please avoid storing highly sensitive personal or
          financial information in the app:
          {'\n\n'}
          • <Text style={styles.bold}>Account & Guardian Data:</Text> Your name, email, phone
          number, optional birthday, and guardian contacts are stored in a project database solely
          to demonstrate app functionality. Passwords are hashed before storage.
          {'\n'}• <Text style={styles.bold}>Security Limitation:</Text> While standard basic
          protections (hashed passwords and JWT tokens) are used, this project has not undergone
          professional security auditing or penetration testing.
          {'\n'}• <Text style={styles.bold}>Location & Camera:</Text> GPS location is requested
          only when you use SOS, Live Location, or Safe Map. Photos, videos, and profile pictures
          taken or selected in the app stay locally on your device.
          {'\n'}• <Text style={styles.bold}>No Third-Party Selling:</Text> We do not sell,
          rent, or share your data with advertisers.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.card,
    padding: SPACING.lg,
    ...SHADOW,
  },
  noticeBox: {
    backgroundColor: COLORS.blush,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDDFE1',
  },
  noticeTitle: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginBottom: 4,
  },
  noticeBody: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
  },
  heading: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  body: { fontSize: 14, lineHeight: 22, color: COLORS.text },
  bold: { fontWeight: '700', color: COLORS.text },
});

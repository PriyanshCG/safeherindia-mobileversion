import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '../utils/theme';
// Displays the 2-step registration progress bar at the top of the screen
export default function Stepper({ currentStep }) {
    const stepLabel = currentStep === 1
        ? 'Step 1 of 2 \u2192 Essential Details'
        : 'Step 2 of 2 \u2192 Emergency Contact';
    return (<View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.stepItem}>
          <View style={[styles.circle, styles.circleActive]}>
            <Text style={styles.circleTextActive}>1</Text>
          </View>
          <Text style={styles.labelActive}>Essential Details</Text>
        </View>

        <View style={[styles.line, currentStep === 2 && styles.lineActive]}/>

        <View style={styles.stepItem}>
          <View style={[styles.circle, currentStep === 2 && styles.circleActive]}>
            <Text style={[styles.circleText, currentStep === 2 && styles.circleTextActive]}>
              2
            </Text>
          </View>
          <Text style={[styles.label, currentStep === 2 && styles.labelActive]}>
            Emergency Contact
          </Text>
        </View>
      </View>

      <Text style={styles.subLabel}>{stepLabel}</Text>
    </View>);
}
const styles = StyleSheet.create({
    container: { marginBottom: SPACING.lg },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    stepItem: { alignItems: 'center' },
    circle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: COLORS.border,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleActive: { borderColor: COLORS.accent, backgroundColor: COLORS.accent },
    circleText: { color: COLORS.textMuted, fontFamily: FONTS.bold, fontSize: 13 },
    circleTextActive: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 13 },
    line: {
        height: 2,
        width: 54,
        backgroundColor: COLORS.border,
        marginHorizontal: SPACING.sm,
        marginBottom: 18,
    },
    lineActive: { backgroundColor: COLORS.accent },
    label: { marginTop: 4, fontSize: 11, color: COLORS.textMuted },
    labelActive: { marginTop: 4, fontSize: 11, color: COLORS.accent, fontWeight: '700' },
    subLabel: {
        textAlign: 'center',
        marginTop: SPACING.sm,
        fontSize: 13,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
});

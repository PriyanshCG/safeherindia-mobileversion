import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING } from '../utils/theme';
// Evaluates the 4 password rules and returns rule status + score
export const checkPasswordRules = (password) => {
    const rules = [
        { key: 'length', label: 'At least 8 characters', met: password.length >= 8 },
        {
            key: 'case',
            label: 'Contains uppercase and lowercase letters',
            met: /[a-z]/.test(password) && /[A-Z]/.test(password),
        },
        { key: 'number', label: 'Contains at least one number', met: /\d/.test(password) },
        {
            key: 'special',
            label: 'Contains at least one special character',
            met: /[^A-Za-z0-9]/.test(password),
        },
    ];
    const score = rules.filter((r) => r.met).length;
    return { rules, score, allMet: score === 4 };
};
// Renders the 4-segment strength bar and live checklist under the Password field
export default function PasswordRules({ password }) {
    const { rules, score } = checkPasswordRules(password);
    const segmentColor = (index) => {
        if (index >= score)
            return COLORS.border;
        if (score <= 1)
            return COLORS.sosRed;
        if (score <= 3)
            return '#E09F3E';
        return COLORS.success;
    };
    return (<View style={styles.container}>
      <Text style={styles.title}>Password strength</Text>
      <View style={styles.barRow}>
        {[0, 1, 2, 3].map((idx) => (<View key={idx} style={[styles.segment, { backgroundColor: segmentColor(idx) }]}/>))}
      </View>

      {rules.map((rule) => (<View key={rule.key} style={styles.ruleRow}>
          <Ionicons name={rule.met ? 'checkmark-circle' : 'close-circle'} size={18} color={rule.met ? COLORS.success : '#9E9E9E'}/>
          <Text style={[styles.ruleText, rule.met && styles.ruleMet]}>{rule.label}</Text>
        </View>))}
    </View>);
}
const styles = StyleSheet.create({
    container: {
        marginTop: SPACING.xs,
        marginBottom: SPACING.md,
        backgroundColor: COLORS.blush,
        padding: SPACING.sm,
        borderRadius: 12,
    },
    title: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted, marginBottom: 6 },
    barRow: { flexDirection: 'row', gap: 6, marginBottom: SPACING.sm },
    segment: { flex: 1, height: 6, borderRadius: 4 },
    ruleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    ruleText: { marginLeft: 8, fontSize: 12, color: COLORS.textMuted },
    ruleMet: { color: COLORS.success, fontWeight: '600' },
});

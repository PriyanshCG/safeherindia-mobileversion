// Register Step 2 — emergency contact with contact picker
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/client';
import ContactPickerModal from '../components/ContactPickerModal';
import SafeHerLogo from '../components/SafeHerLogo';
import { Picker } from '@react-native-picker/picker';
const C = {
    primary: '#8B4668', secondary: '#C94A7D', darkPlum: '#2D1B2E',
    secTint: '#FFD9E2', surface: '#FFFFFF', outline: '#D6C1C8',
    textMuted: '#6A5A60', text: '#2D1B2E', softBlush: '#FFF1F3',
    warning: '#D97706', successTint: '#C0FFD7',
};
// Step 2 — add first guardian/emergency contact
export default function RegisterStep2Screen({ navigation, route }) {
    const { user, register, completeOnboarding } = useAuth();
    const params = route.params;
    const [contactName, setContactName] = useState('');
    const [contactPhone, setContactPhone] = useState('');
    const [relationship, setRelationship] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPicker, setShowPicker] = useState(false);
    // Pick from phone contacts
    const handleContactPicked = (c) => {
        setContactName(c.name);
        setContactPhone(c.phone.replace(/\D/g, '').slice(-10));
        setShowPicker(false);
    };
    // Complete registration and save primary guardian if entered
    const handleRegister = async () => {
        setLoading(true);
        try {
            if (!user && params) {
                await register(params.name, params.email, params.phone, params.password);
            }
            if (contactName.trim() && contactPhone.trim()) {
                await apiClient.post('/guardians', {
                    name: contactName.trim(),
                    phone: contactPhone.trim(),
                    relationship: relationship || 'Mother',
                    isPrimary: true,
                });
            }
            await completeOnboarding();
        }
        catch (e) {
            Alert.alert('Registration failed', e?.response?.data?.message || e?.message || 'Please try again.');
        }
        finally {
            setLoading(false);
        }
    };
    // Skip adding emergency contact and finish onboarding
    const handleSkip = async () => {
        setLoading(true);
        try {
            if (!user && params) {
                await register(params.name, params.email, params.phone, params.password);
            }
            await completeOnboarding();
        }
        catch (e) {
            Alert.alert('Registration failed', e?.response?.data?.message || e?.message || 'Please try again.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: C.darkPlum }} keyboardShouldPersistTaps="handled">
        {/* Dark header with portrait backdrop and completed stepper */}
        <View style={styles.header}>
          <Image source={require('../../assets/login_portrait_backdrop.jpg')} style={styles.headerBg} resizeMode="cover"/>
          <View style={styles.headerOverlay}/>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.canGoBack() && navigation.goBack()} disabled={!navigation.canGoBack()}>
              {navigation.canGoBack() && (<Ionicons name="arrow-back" size={20} color="#fff"/>)}
              <SafeHerLogo size={32} showBackground/>
              <Text style={styles.brandName}>SafeHer India</Text>
            </TouchableOpacity>
            <Text style={styles.stepLabel}>Step 2 of 2</Text>
          </View>

          {/* Stepper - Step 1 is clickable to return to Essential Details */}
          <View style={styles.stepperRow}>
            <TouchableOpacity style={styles.stepItem} onPress={() => navigation.canGoBack() && navigation.goBack()} disabled={!navigation.canGoBack()}>
              <View style={[styles.stepCircle, { backgroundColor: C.secondary }]}>
                <Ionicons name="checkmark" size={18} color="#1C000E"/>
              </View>
              <Text style={[styles.stepText, { color: 'rgba(255,255,255,0.9)' }]}>Essential{'\n'}Details</Text>
            </TouchableOpacity>
            <View style={[styles.stepLine, { borderColor: C.secondary }]}/>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, { backgroundColor: C.secondary }]}>
                <Text style={styles.stepNum}>2</Text>
              </View>
              <Text style={styles.stepText}>Emergency{'\n'}Contact</Text>
            </View>
          </View>

          <Text style={styles.headerTitle}>One more thing...</Text>
          <Text style={styles.headerSub}>Add your primary emergency contact to stay protected</Text>
        </View>

        {/* White form sheet */}
        <View style={styles.sheet}>
          {/* Warning info card */}
          <View style={styles.infoCard}>
            <Ionicons name="warning-outline" size={22} color={C.warning} style={{ marginTop: 2 }}/>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.infoTitle}>Primary Emergency Contact</Text>
              <Text style={styles.infoSub}>This person will be immediately notified when you trigger SOS or share your location</Text>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Contact Name (e.g., Mom, Best Friend, Sister)</Text>
            <TextInput style={styles.input} placeholder="Enter contact name" placeholderTextColor={C.textMuted} value={contactName} onChangeText={setContactName}/>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Contact Phone Number</Text>
            <View style={styles.phoneRow}>
              <View style={styles.phonePre}><Text style={styles.phonePreText}>+91</Text></View>
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="98765 43210" placeholderTextColor={C.textMuted} value={contactPhone} onChangeText={(t) => setContactPhone(t.replace(/[^0-9]/g, ''))} keyboardType="phone-pad" maxLength={10}/>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Relationship</Text>
            <View style={styles.relChips}>
              {['Mother', 'Father', 'Sister', 'Brother', 'Spouse', 'Friend', 'Relative', 'Other'].map((r) => {
                const active = relationship === r;
                return (
                  <TouchableOpacity
                    key={r}
                    style={[styles.relChip, active && styles.relChipActive]}
                    onPress={() => setRelationship(r)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.relChipText, active && styles.relChipTextActive]}>{r}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Pick from contacts button */}
          <TouchableOpacity style={styles.contactBtn} onPress={() => setShowPicker(true)}>
            <Ionicons name="people-outline" size={20} color={C.primary}/>
            <Text style={styles.contactBtnText}>Pick from phone contacts</Text>
          </TouchableOpacity>

          {/* Footer buttons */}
          <View style={styles.footerBtns}>
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} disabled={loading}>
              <Text style={styles.skipText}>SKIP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { flex: 1.6 }]} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.saveBtnText}>SAVE & CONTINUE</Text>}
            </TouchableOpacity>
          </View>

          <Text style={styles.note}>You can add more contacts later in Guardian Network</Text>

          {navigation.canGoBack() && (<TouchableOpacity style={styles.backPart1Btn} onPress={() => navigation.goBack()} disabled={loading}>
              <Ionicons name="arrow-back" size={16} color={C.primary}/>
              <Text style={styles.backPart1Text}>Back to Essential Details (Step 1)</Text>
            </TouchableOpacity>)}
        </View>
      </ScrollView>

      {/* Contact picker modal */}
      <ContactPickerModal visible={showPicker} onClose={() => setShowPicker(false)} onSelect={handleContactPicked}/>
    </KeyboardAvoidingView>);
}
const styles = StyleSheet.create({
    header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 48, gap: 16, position: 'relative', overflow: 'hidden' },
    headerBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.35 },
    headerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45,27,46,0.72)' },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    brandName: { fontSize: 14, fontWeight: '600', color: '#fff' },
    stepLabel: { fontSize: 12, color: '#FFD9E2' },
    stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 4 },
    stepItem: { alignItems: 'center', gap: 4 },
    stepCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    stepNum: { fontSize: 14, fontWeight: '600', color: '#1C000E' },
    stepText: { fontSize: 12, color: '#fff', textAlign: 'center', lineHeight: 16 },
    stepLine: { width: 40, borderTopWidth: 2, borderColor: C.secondary, marginBottom: 20 },
    headerTitle: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.25 },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48, gap: 16, shadowColor: '#2D1B2E', shadowOffset: { width: 0, height: -12 }, shadowOpacity: 0.35, shadowRadius: 32, elevation: 16 },
    infoCard: { flexDirection: 'row', backgroundColor: '#FFF1F3', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(201,74,125,0.3)', padding: 16, gap: 12 },
    infoTitle: { fontSize: 14, fontWeight: '600', color: '#2D1B2E' },
    infoSub: { fontSize: 12, color: '#6A5A60', lineHeight: 18 },
    fieldGroup: { gap: 4 },
    label: { fontSize: 14, fontWeight: '600', color: '#2D1B2E' },
    input: { height: 48, borderWidth: 1, borderColor: '#D6C1C8', borderRadius: 12, paddingHorizontal: 16, fontSize: 14, color: '#2D1B2E', backgroundColor: '#fff' },
    phoneRow: { flexDirection: 'row', gap: 8 },
    phonePre: { height: 48, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#D6C1C8', backgroundColor: '#F4EFF2', alignItems: 'center', justifyContent: 'center' },
    phonePreText: { fontSize: 14, fontWeight: '600', color: '#2D1B2E' },
    relChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
    relChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFF1F3', borderWidth: 1, borderColor: '#EDDFE1' },
    relChipActive: { backgroundColor: '#8B4668', borderColor: '#8B4668' },
    relChipText: { fontSize: 13, fontWeight: '600', color: '#2D1B2E' },
    relChipTextActive: { color: '#fff' },
    contactBtn: { height: 48, borderRadius: 14, borderWidth: 1, borderColor: '#8B4668', backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    contactBtnText: { fontSize: 14, fontWeight: '600', color: '#8B4668' },
    footerBtns: { flexDirection: 'row', gap: 12, marginTop: 8 },
    skipBtn: { flex: 1, height: 52, borderRadius: 14, borderWidth: 1, borderColor: '#8B4668', alignItems: 'center', justifyContent: 'center' },
    skipText: { fontSize: 14, fontWeight: '600', color: '#8B4668', letterSpacing: 0.6, textTransform: 'uppercase' },
    saveBtn: { height: 52, borderRadius: 14, backgroundColor: '#8B4668', alignItems: 'center', justifyContent: 'center' },
    saveBtnText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
    note: { textAlign: 'center', fontSize: 12, color: '#6A5A60' },
    backPart1Btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
    backPart1Text: { fontSize: 13, fontWeight: '600', color: '#8B4668' },
});

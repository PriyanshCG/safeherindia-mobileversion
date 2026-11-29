// Register Step 1 — dark header with stepper + white form sheet
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SafeHerLogo from '../components/SafeHerLogo';
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', white: '#FFFFFF', secTint: '#FFD9E2',
    surface: '#FFFFFF', outline: '#D6C1C8', textMuted: '#6A5A60',
    text: '#2D1B2E', background: '#FAF5F8', success: '#2E9E6B', outlineSubtle: '#EDDFE1',
    error: '#E53935', errorBg: '#FFF5F5',
};
// Strength color palette: red → yellow → light green → dark green
const STRENGTH_COLORS = ['#E53935', '#FBC02D', '#66BB6A', '#2E7D32'];
const STRENGTH_LABELS = ['', 'Weak', 'Medium', 'Good', 'Strong'];
// Step 1 registration - essential details
export default function RegisterStep1Screen({ navigation }) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [formError, setFormError] = useState('');
    const clearError = (key) => {
        if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: false }));
        if (formError) setFormError('');
    };
    // Password strength rules check
    const has8 = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password) && /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const strength = [has8, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
    const displayStrength = password.length > 0 && strength === 0 ? 1 : strength;
    const strengthLabel = STRENGTH_LABELS[displayStrength];
    // strength <= 1 = Weak (blocked), 2+ (Medium/Good/Strong) = allowed
    const isWeak = password.length > 0 && strength <= 1;
    const pwMismatch = confirmPw.length > 0 && password !== confirmPw;
    // Validate and proceed to step 2
    const handleContinue = () => {
        const nextErrors = {};
        if (!name.trim()) nextErrors.name = true;
        if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = true;
        if (!/^[6-9]\d{9}$/.test(phone.trim())) nextErrors.phone = true;
        if (!password || isWeak) nextErrors.password = true;
        if (!confirmPw || password !== confirmPw) nextErrors.confirmPw = true;

        if (Object.keys(nextErrors).length > 0) {
            setFieldErrors(nextErrors);
            if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPw) {
                setFormError('Please fill in the highlighted fields.');
            } else if (nextErrors.email) {
                setFormError('Please enter a valid email address.');
            } else if (nextErrors.phone) {
                setFormError('Phone must be a valid 10-digit Indian mobile number.');
            } else if (isWeak) {
                setFormError('Your password is too weak. Make it at least Medium strength.');
            } else if (nextErrors.confirmPw) {
                setFormError('Passwords do not match.');
            }
            return;
        }
        if (!agreed) {
            setFormError('Please agree to the Terms of Service and Privacy Policy.');
            return;
        }
        setFieldErrors({});
        setFormError('');
        navigation.navigate('Register2', {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            password,
        });
    };
    // Single rule row component
    const RuleItem = ({ ok, text }) => (<View style={styles.ruleRow}>
      <View style={[styles.ruleDot, { backgroundColor: ok ? C.success : C.outline }]}>
        <Ionicons name={ok ? 'checkmark' : 'close'} size={10} color="#fff"/>
      </View>
      <Text style={[styles.ruleText, { color: ok ? C.text : C.textMuted }]}>{text}</Text>
    </View>);
    return (<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: C.darkPlum }} keyboardShouldPersistTaps="handled">
        {/* Dark header with portrait backdrop and stepper */}
        <View style={styles.header}>
          <Image source={require('../../assets/login_portrait_backdrop.jpg')} style={styles.headerBg} resizeMode="cover"/>
          <View style={styles.headerOverlay}/>
          <View style={styles.headerTop}>
            {/* Real SVG logo */}
            <View style={styles.logoRow}>
              <SafeHerLogo size={32} showBackground/>
              <Text style={styles.brandName}>SafeHer India</Text>
            </View>
            <Text style={styles.stepLabel}>Step 1 of 2</Text>
          </View>

          {/* Stepper */}
          <View style={styles.stepperRow}>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, { backgroundColor: C.secondary }]}>
                <Text style={styles.stepNum}>1</Text>
              </View>
              <Text style={styles.stepText}>Essential{'\n'}Details</Text>
            </View>
            <View style={styles.stepLine}/>
            <View style={styles.stepItem}>
              <View style={[styles.stepCircle, { backgroundColor: 'transparent', borderWidth: 2, borderColor: C.secTint }]}>
                <Text style={[styles.stepNum, { color: '#fff' }]}>2</Text>
              </View>
              <Text style={[styles.stepText, { color: 'rgba(255,255,255,0.75)' }]}>Emergency{'\n'}Contact</Text>
            </View>
          </View>

          <Text style={styles.headerTitle}>Create your account</Text>
          <Text style={styles.headerSub}>Your safety journey starts here</Text>
        </View>

        {/* White form sheet */}
        <View style={styles.sheet}>
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, fieldErrors.name && { color: C.error }]}>Full Name</Text>
            <TextInput style={[styles.input, fieldErrors.name && styles.inputError]} placeholder="Enter your full name" placeholderTextColor={C.textMuted} value={name} onChangeText={(t) => { setName(t); clearError('name'); }}/>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, fieldErrors.email && { color: C.error }]}>Email</Text>
            <TextInput style={[styles.input, fieldErrors.email && styles.inputError]} placeholder="you@example.com" placeholderTextColor={C.textMuted} value={email} onChangeText={(t) => { setEmail(t); clearError('email'); }} keyboardType="email-address" autoCapitalize="none"/>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, fieldErrors.phone && { color: C.error }]}>Phone Number</Text>
            <View style={styles.phoneRow}>
              <View style={styles.phonePre}><Text style={styles.phonePreText}>+91</Text></View>
              <TextInput style={[styles.input, { flex: 1 }, fieldErrors.phone && styles.inputError]} placeholder="10-digit mobile number" placeholderTextColor={C.textMuted} value={phone} onChangeText={(t) => { setPhone(t.replace(/[^0-9]/g, '')); clearError('phone'); }} keyboardType="phone-pad" maxLength={10}/>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, (fieldErrors.password || isWeak) && { color: C.error }]}>Password</Text>
            <View style={styles.pwRow}>
              <TextInput style={[styles.input, { flex: 1, paddingRight: 44 }, (fieldErrors.password || isWeak) && styles.inputError]} placeholder="Create password" placeholderTextColor={C.textMuted} value={password} onChangeText={(t) => { setPassword(t); clearError('password'); }} secureTextEntry={!showPw}/>
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPw(!showPw)}>
                <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={(fieldErrors.password || isWeak) ? C.error : C.textMuted}/>
              </TouchableOpacity>
            </View>
          </View>

          {/* Strength bar with per-segment colours */}
          {password.length > 0 && (<View style={styles.strengthBox}>
              <View style={styles.strengthRow}>
                <Text style={styles.strengthLabel}>Password strength</Text>
                <Text style={[styles.strengthLabel, { color: STRENGTH_COLORS[displayStrength - 1], fontWeight: '700' }]}>
                  {strengthLabel}
                </Text>
              </View>
              <View style={styles.strengthBars}>
                {[0, 1, 2, 3].map((i) => (<View key={i} style={[
                    styles.strengthBar,
                    { backgroundColor: i < displayStrength ? STRENGTH_COLORS[displayStrength - 1] : C.outlineSubtle },
                ]}/>))}
              </View>
              {/* Weak warning */}
              {isWeak && (<Text style={styles.weakWarning}>⚠ Password is too weak. Add uppercase, numbers or symbols.</Text>)}
              <View style={{ gap: 4, marginTop: 8 }}>
                <RuleItem ok={has8} text="At least 8 characters"/>
                <RuleItem ok={hasUpper} text="Contains uppercase and lowercase"/>
                <RuleItem ok={hasNumber} text="Contains at least one number"/>
                <RuleItem ok={hasSpecial} text="Contains at least one special character"/>
              </View>
            </View>)}

          <View style={styles.fieldGroup}>
            <Text style={[styles.label, (fieldErrors.confirmPw || pwMismatch) && { color: C.error }]}>Confirm Password</Text>
            <View style={styles.pwRow}>
              <TextInput style={[styles.input, { flex: 1, paddingRight: 44 }, (fieldErrors.confirmPw || pwMismatch) && styles.inputError]} placeholder="Re-enter password" placeholderTextColor={C.textMuted} value={confirmPw} onChangeText={(t) => { setConfirmPw(t); clearError('confirmPw'); }} secureTextEntry={!showConfirm}/>
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirm(!showConfirm)}>
                <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={(fieldErrors.confirmPw || pwMismatch) ? C.error : C.textMuted}/>
              </TouchableOpacity>
            </View>
            {pwMismatch && <Text style={styles.weakWarning}>Passwords do not match</Text>}
          </View>

          {/* Terms checkbox */}
          <TouchableOpacity style={styles.termsRow} onPress={() => { setAgreed(!agreed); if (formError) setFormError(''); }}>
            <View style={[styles.checkbox, { backgroundColor: agreed ? C.primary : 'transparent' }]}>
              {agreed && <Ionicons name="checkmark" size={12} color="#fff"/>}
            </View>
            <Text style={styles.termsText}>I agree to the <Text style={{ color: C.primary, fontWeight: '600' }}>Terms of Service</Text> and <Text style={{ color: C.primary, fontWeight: '600' }}>Privacy Policy</Text></Text>
          </TouchableOpacity>

          {formError ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={C.error}/>
              <Text style={styles.errorBannerText}>{formError}</Text>
            </View>
          ) : null}

          {/* Disabled when weak */}
          <TouchableOpacity style={[styles.continueBtn, isWeak && { backgroundColor: C.outline }]} onPress={handleContinue} disabled={loading || isWeak}>
            {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.continueBtnText}>CONTINUE</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={{ marginTop: 16 }} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Already have an account? <Text style={{ color: C.primary, fontWeight: '600' }}>Login</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>);
}
const styles = StyleSheet.create({
    header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 48, gap: 16, position: 'relative', overflow: 'hidden', backgroundColor: C.darkPlum },
    headerBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.35 },
    headerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(45,27,46,0.72)' },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    brandName: { fontSize: 14, fontWeight: '600', color: '#fff' },
    stepLabel: { fontSize: 12, color: '#FFD9E2' },
    stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 4 },
    stepItem: { alignItems: 'center', gap: 4 },
    stepCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    stepNum: { fontSize: 14, fontWeight: '600', color: '#1C000E' },
    stepText: { fontSize: 12, color: '#fff', textAlign: 'center', lineHeight: 16 },
    stepLine: { width: 40, height: 2, backgroundColor: 'rgba(255,255,255,0.35)', marginBottom: 20 },
    headerTitle: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.25 },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 48, gap: 16, shadowColor: '#2D1B2E', shadowOffset: { width: 0, height: -12 }, shadowOpacity: 0.35, shadowRadius: 32, elevation: 16 },
    fieldGroup: { gap: 4 },
    label: { fontSize: 14, fontWeight: '600', color: '#2D1B2E' },
    input: { height: 48, borderWidth: 1, borderColor: '#D6C1C8', borderRadius: 12, paddingHorizontal: 16, fontSize: 14, color: '#2D1B2E', backgroundColor: '#fff' },
    inputError: { borderColor: '#E53935', borderWidth: 1.5, backgroundColor: '#FFF5F5' },
    errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF5F5', borderWidth: 1, borderColor: '#FFCDD2', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
    errorBannerText: { flex: 1, fontSize: 13, color: '#E53935', fontWeight: '500' },
    pwRow: { position: 'relative', flexDirection: 'row', alignItems: 'center' },
    eyeBtn: { position: 'absolute', right: 12, padding: 4 },
    phoneRow: { flexDirection: 'row', gap: 8 },
    phonePre: { height: 48, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#D6C1C8', backgroundColor: '#F4EFF2', alignItems: 'center', justifyContent: 'center' },
    phonePreText: { fontSize: 14, fontWeight: '600', color: '#2D1B2E' },
    strengthBox: { gap: 8 },
    strengthRow: { flexDirection: 'row', justifyContent: 'space-between' },
    strengthLabel: { fontSize: 12, color: '#2D1B2E' },
    strengthBars: { flexDirection: 'row', gap: 4 },
    strengthBar: { flex: 1, height: 6, borderRadius: 3 },
    weakWarning: { fontSize: 12, color: '#E53935', fontWeight: '500' },
    ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    ruleDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    ruleText: { fontSize: 12 },
    termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    checkbox: { width: 16, height: 16, borderRadius: 3, borderWidth: 1, borderColor: '#D6C1C8', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
    termsText: { flex: 1, fontSize: 12, color: '#6A5A60', lineHeight: 18 },
    continueBtn: { height: 52, backgroundColor: '#8B4668', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    continueBtnText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
    loginLink: { textAlign: 'center', fontSize: 14, color: '#6A5A60' },
});

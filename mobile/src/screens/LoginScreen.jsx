// Login screen — Stitch portrait backdrop with swipe-up / tap-to-open login sheet
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ImageBackground, Animated, PanResponder, Dimensions, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { FONTS } from '../utils/theme';
import SafeHerLogo from '../components/SafeHerLogo';
const { height: SCREEN_H } = Dimensions.get('window');
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', white: '#FFFFFF', secTint: '#FFD9E2',
    surface: '#FFFFFF', outline: '#D6C1C8', textMuted: '#6A5A60',
    text: '#2D1B2E', softBlush: '#FFF1F3',
    error: '#E53935', errorBg: '#FFF5F5',
};
// Login screen with empowering portrait backdrop and animated slide-up login sheet
export default function LoginScreen({ navigation }) {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [emailError, setEmailError] = useState(false);
    const [passwordError, setPasswordError] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const sheetY = useRef(new Animated.Value(SCREEN_H)).current;
    const floatAnim = useRef(new Animated.Value(0)).current;
    // Floating arrow animation on the "Scroll up to Login" trigger
    useEffect(() => {
        Animated.loop(Animated.sequence([
            Animated.timing(floatAnim, { toValue: -6, duration: 900, useNativeDriver: true }),
            Animated.timing(floatAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
        ])).start();
    }, []);
    // Slides the login sheet up into view
    const openSheet = () => {
        setSheetOpen(true);
        Animated.timing(sheetY, {
            toValue: 0,
            duration: 380,
            useNativeDriver: true,
        }).start();
    };
    // Slides the login sheet back down to reveal the portrait backdrop
    const closeSheet = () => {
        Animated.timing(sheetY, {
            toValue: SCREEN_H,
            duration: 340,
            useNativeDriver: true,
        }).start(() => setSheetOpen(false));
    };
    // Detects vertical swipe up on backdrop or swipe down on sheet handle
    const backdropPan = useRef(PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 16,
        onPanResponderRelease: (_, g) => {
            if (g.dy < -40)
                openSheet();
        },
    })).current;
    const sheetPan = useRef(PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > 16,
        onPanResponderRelease: (_, g) => {
            if (g.dy > 40)
                closeSheet();
        },
    })).current;
    // Validates and submits login credentials
    const handleLogin = async () => {
        const trimmedEmail = email.trim().toLowerCase();
        const emptyEmail = !trimmedEmail;
        const emptyPassword = !password.trim();
        if (emptyEmail || emptyPassword) {
            setEmailError(emptyEmail);
            setPasswordError(emptyPassword);
            setErrorMsg('Please enter both email and password.');
            return;
        }
        setEmailError(false);
        setPasswordError(false);
        setErrorMsg('');
        setLoading(true);
        try {
            await login(trimmedEmail, password);
        }
        catch (e) {
            setEmailError(true);
            setPasswordError(true);
            setErrorMsg(e?.response?.data?.message || 'Invalid email or password.');
        }
        finally {
            setLoading(false);
        }
    };
    return (<View style={styles.container} {...backdropPan.panHandlers}>
      {/* Full-bleed empowering Indian woman portrait */}
      <ImageBackground source={require('../../assets/login_portrait_backdrop.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover">
        <LinearGradient colors={['rgba(45,27,46,0.55)', 'rgba(45,27,46,0.25)', 'rgba(45,27,46,0.95)']} locations={[0, 0.45, 0.92]} style={StyleSheet.absoluteFill}/>
      </ImageBackground>

      {/* Top Brand Mark */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          {/* Official SVG logo */}
          <SafeHerLogo size={36} showBackground={true}/>
          <Text style={styles.brandName}>SafeHer India</Text>
        </View>
        {sheetOpen ? (<TouchableOpacity style={styles.pillBadge} onPress={closeSheet}>
            <Text style={styles.pillText}>Overview</Text>
          </TouchableOpacity>) : (<View style={styles.pillBadge}>
            <Text style={styles.pillText}>24/7 Protected</Text>
          </View>)}
      </View>

      {/* Hero Story + Scroll Up Trigger */}
      <View style={styles.hero}>
        <Text style={styles.captionTop}>YOUR SAFETY, OUR PRIORITY</Text>
        <Text style={styles.heroTitle}>Empowering Every Journey Across India</Text>
        <Text style={styles.heroBody}>
          Instant SOS alerts to your trusted guardians, live safe-zone maps, and 24/7 emergency helplines—always one tap away.
        </Text>

        {/* Compact trust highlights */}
        <View style={styles.trustRow}>
          {[
            ['Instant', 'SOS Alerts'],
            ['Live', 'Safe Map'],
            ['Trusted', 'Guardians'],
        ].map(([top, sub]) => (<View key={top} style={styles.trustCell}>
              <Text style={styles.trustLabel}>{top}</Text>
              <Text style={styles.trustSub}>{sub}</Text>
            </View>))}
        </View>

        {/* Animated Scroll Up Trigger */}
        <TouchableOpacity style={styles.scrollTrigger} onPress={openSheet} activeOpacity={0.9}>
          <View style={styles.triggerHandle}/>
          <Animated.View style={[styles.triggerRow, { transform: [{ translateY: floatAnim }] }]}>
            <Ionicons name="chevron-up" size={20} color={C.primary}/>
            <Text style={styles.triggerTitle}>Scroll up to Login</Text>
          </Animated.View>
          <Text style={styles.triggerSub}>Welcome back · Sign in to your circle</Text>
        </TouchableOpacity>
      </View>

      {/* Animated Slide-Up Login Sheet */}
      <Animated.View pointerEvents={sheetOpen ? 'auto' : 'none'} style={[styles.sheetOverlay, { transform: [{ translateY: sheetY }] }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
          <View style={styles.sheet}>
            <TouchableOpacity style={styles.sheetCloseArea} onPress={closeSheet} {...sheetPan.panHandlers}>
              <View style={styles.sheetHandle}/>
              <Ionicons name="chevron-down" size={18} color={C.textMuted}/>
            </TouchableOpacity>

            <Text style={styles.sheetTitle}>Welcome back</Text>
            <Text style={styles.sheetSub}>Sign in to stay connected with your guardians</Text>

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, emailError && { color: C.error }]}>Email</Text>
                <TextInput
                  style={[styles.input, emailError && styles.inputError]}
                  placeholder="priya.sharma@gmail.com"
                  placeholderTextColor={C.textMuted}
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (emailError) setEmailError(false);
                    if (errorMsg) setErrorMsg('');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, passwordError && { color: C.error }]}>Password</Text>
                <View style={styles.pwRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, paddingRight: 44 }, passwordError && styles.inputError]}
                    placeholder="Enter your password"
                    placeholderTextColor={C.textMuted}
                    value={password}
                    onChangeText={(t) => {
                      setPassword(t);
                      if (passwordError) setPasswordError(false);
                      if (errorMsg) setErrorMsg('');
                    }}
                    secureTextEntry={!showPw}
                  />
                  <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPw(!showPw)}>
                    <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={20} color={passwordError ? C.error : C.textMuted}/>
                  </TouchableOpacity>
                </View>
              </View>

              {errorMsg ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={16} color={C.error}/>
                  <Text style={styles.errorBannerText}>{errorMsg}</Text>
                </View>
              ) : null}

              <TouchableOpacity style={styles.forgotRow}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.loginBtnText}>LOGIN</Text>}
              </TouchableOpacity>
            </View>

            <Text style={styles.registerRow}>
              New here?{' '}
              <Text style={styles.registerLink} onPress={() => navigation.navigate('Register1')}>
                Create an account
              </Text>
            </Text>

            <View style={styles.lockRow}>
              <Ionicons name="lock-closed-outline" size={14} color={C.primary}/>
              <Text style={styles.lockText}>Your data is encrypted and secure</Text>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Animated.View>
    </View>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: C.darkPlum, justifyContent: 'space-between' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 52, zIndex: 10 },
    logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    logoCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
    logoInner: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
    petal: { position: 'absolute', width: 8, height: 14, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.22)', borderWidth: 1, borderColor: '#fff' },
    dotCircle: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.secTint, position: 'absolute', top: 2 },
    brandName: { fontSize: 20, fontFamily: FONTS.bold, color: '#fff' },
    pillBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
    pillText: { fontSize: 12, color: '#fff', fontWeight: '500' },
    hero: { paddingHorizontal: 20, paddingBottom: 28, gap: 12, zIndex: 10 },
    captionTop: { fontSize: 12, color: C.secTint, letterSpacing: 1.6, fontWeight: '600' },
    heroTitle: { fontSize: 28, fontFamily: FONTS.bold, color: '#fff', lineHeight: 34, letterSpacing: -0.25 },
    heroBody: { fontSize: 14, color: 'rgba(255,255,255,0.92)', lineHeight: 21 },
    trustRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
    trustCell: { flex: 1, backgroundColor: 'rgba(45,27,46,0.65)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center' },
    trustLabel: { fontSize: 14, fontFamily: FONTS.bold, color: '#fff' },
    trustSub: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
    scrollTrigger: { marginTop: 10, backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', shadowColor: C.darkPlum, shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.35, shadowRadius: 24, elevation: 12 },
    triggerHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.outline, marginBottom: 8 },
    triggerRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    triggerTitle: { fontSize: 15, fontFamily: FONTS.bold, color: C.primary },
    triggerSub: { fontSize: 12, color: C.textMuted, marginTop: 4 },
    sheetOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30, justifyContent: 'flex-end' },
    sheet: { backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, shadowColor: C.darkPlum, shadowOffset: { width: 0, height: -16 }, shadowOpacity: 0.42, shadowRadius: 48, elevation: 20 },
    sheetCloseArea: { alignItems: 'center', paddingVertical: 4, gap: 2, marginBottom: 8 },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.outline },
    sheetTitle: { fontSize: 28, fontFamily: FONTS.bold, color: C.text, letterSpacing: -0.25 },
    sheetSub: { fontSize: 14, color: C.textMuted, marginTop: 4, marginBottom: 20 },
    form: { gap: 16 },
    fieldGroup: { gap: 4 },
    label: { fontSize: 14, fontWeight: '600', color: C.text },
    input: { height: 48, borderWidth: 1, borderColor: C.outline, borderRadius: 12, paddingHorizontal: 16, fontSize: 14, color: C.text, backgroundColor: C.surface },
    inputError: { borderColor: C.error, borderWidth: 1.5, backgroundColor: C.errorBg },
    errorBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.errorBg, borderWidth: 1, borderColor: '#FFCDD2', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
    errorBannerText: { flex: 1, fontSize: 13, color: C.error, fontWeight: '500' },
    pwRow: { position: 'relative', flexDirection: 'row', alignItems: 'center' },
    eyeBtn: { position: 'absolute', right: 12, padding: 4 },
    forgotRow: { alignSelf: 'flex-end', marginTop: -8 },
    forgotText: { fontSize: 14, fontWeight: '600', color: C.primary },
    loginBtn: { height: 52, backgroundColor: C.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center', shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    loginBtnText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
    registerRow: { textAlign: 'center', fontSize: 14, color: C.textMuted, marginTop: 16 },
    registerLink: { fontWeight: '600', color: C.primary },
    lockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 12 },
    lockText: { fontSize: 12, color: C.textMuted },
});

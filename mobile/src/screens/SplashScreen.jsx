// Splash screen — gradient background with logo animation and loading dots
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import SafeHerLogo from '../components/SafeHerLogo';
const { width } = Dimensions.get('window');
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', white: '#FFFFFF', secTint: '#FFD9E2',
};
// Main splash screen component with animated logo and dots
export default function SplashScreen({ navigation }) {
    const logoScale = useRef(new Animated.Value(0.5)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const dot1 = useRef(new Animated.Value(0.3)).current;
    const dot2 = useRef(new Animated.Value(0.3)).current;
    const dot3 = useRef(new Animated.Value(0.3)).current;
    useEffect(() => {
        // Animate logo in
        Animated.parallel([
            Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, friction: 5, tension: 60 }),
            Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]).start(() => {
            Animated.timing(textOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
        });
        // Pulsing dots
        const pulseDot = (dot, delay) => Animated.loop(Animated.sequence([
            Animated.timing(dot, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
            Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ])).start();
        pulseDot(dot1, 0);
        pulseDot(dot2, 150);
        pulseDot(dot3, 300);
        // Auto-navigate after 2.4s if rendered inside navigator
        const timer = setTimeout(() => navigation?.replace('Login'), 2400);
        return () => clearTimeout(timer);
    }, []);
    return (<View style={styles.container}>
      <View style={styles.overlay}/>

      {/* Logo + Text Center */}
      <View style={styles.center}>
        <Animated.View style={[styles.logoCircle, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          {/* Official SVG logo */}
          <SafeHerLogo size={112} showBackground={false}/>
        </Animated.View>

        <Animated.View style={{ opacity: textOpacity, alignItems: 'center', marginTop: 24 }}>
          <Text style={styles.title}>SafeHer India</Text>
          <Text style={styles.subtitle}>Empowering Every Journey.{'\n'}Your Safety, Our Priority.</Text>
        </Animated.View>
      </View>

      {/* Footer loading dots */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          <Animated.View style={[styles.dot, { opacity: dot1 }]}/>
          <Animated.View style={[styles.dot, { opacity: dot2, marginHorizontal: 6 }]}/>
          <Animated.View style={[styles.dot, { opacity: dot3 }]}/>
        </View>
        <Text style={styles.securing}>Securing your circle...</Text>
      </View>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: C.primary,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 48,
        paddingHorizontal: 20,
    },
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: `${C.darkPlum}26`,
    },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    logoCircle: {
        width: 112, height: 112, borderRadius: 56,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
        alignItems: 'center', justifyContent: 'center',
        shadowColor: C.darkPlum, shadowOffset: { width: 0, height: 16 }, shadowRadius: 40, shadowOpacity: 0.28, elevation: 12,
    },
    title: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.25, textAlign: 'center' },
    subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 8, textAlign: 'center', lineHeight: 21 },
    footer: { alignItems: 'center', gap: 8 },
    dots: { flexDirection: 'row', alignItems: 'center' },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#fff' },
    securing: { fontSize: 12, color: '#fff', marginTop: 8 },
});

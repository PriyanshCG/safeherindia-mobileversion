// Fake Call screen — setup + incoming call screens with vibration & ringtone
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Vibration } from 'react-native';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
const C = {
    primary: '#8B4668', primaryDark: '#713051', secondary: '#C94A7D',
    darkPlum: '#2D1B2E', surface: '#FFFFFF', outline: '#D6C1C8',
    textMuted: '#6A5A60', text: '#2D1B2E', background: '#FAF5F8',
    softBlush: '#FFF1F3', primaryTint: '#FFECF1', sosRed: '#D62839',
    success: '#2E9E6B',
};
const TIMER_OPTIONS = [0, 10, 30, 60];
// Fake call screen: setup view + incoming call animation
export default function FakeCallScreen({ navigation }) {
    const [callerName, setCallerName] = useState('Mom');
    const [timerIdx, setTimerIdx] = useState(0);
    const [callState, setCallState] = useState('idle'); // 'idle' | 'ringing' | 'active'
    const [countdown, setCountdown] = useState(0);
    // Start the fake call sequence
    const startFakeCall = () => {
        const delay = TIMER_OPTIONS[timerIdx];
        if (delay === 0) {
            setCallState('ringing');
        }
        else {
            setCountdown(delay);
            const interval = setInterval(() => {
                setCountdown((c) => {
                    if (c <= 1) {
                        clearInterval(interval);
                        setCallState('ringing');
                        return 0;
                    }
                    return c - 1;
                });
            }, 1000);
        }
    };
    if (callState === 'ringing') {
        return <FakeIncomingCallView callerName={callerName} onDecline={() => setCallState('idle')} onAccept={() => setCallState('active')}/>;
    }
    if (callState === 'active') {
        return <FakeActiveCallView callerName={callerName} onHangUp={() => setCallState('idle')}/>;
    }
    const timerLabel = (s) => s === 0 ? 'Now' : s < 60 ? `${s}s` : '1 min';
    return (<View style={styles.container}>
      {/* Primary gradient header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Fake Call</Text>
          <Text style={styles.headerSub}>Schedule a realistic incoming call</Text>
        </View>
      </View>

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          {/* Caller name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Caller Name</Text>
            <TextInput style={styles.input} value={callerName} onChangeText={setCallerName} placeholder="Enter caller name" placeholderTextColor={C.textMuted}/>
          </View>

          {/* Ring timer */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Ring Timer</Text>
            <View style={styles.timerRow}>
              {TIMER_OPTIONS.map((t, i) => (<TouchableOpacity key={t} style={[styles.timerBtn, i === timerIdx && styles.timerBtnActive]} onPress={() => setTimerIdx(i)}>
                  <Text style={[styles.timerText, i === timerIdx && styles.timerTextActive]}>{timerLabel(t)}</Text>
                </TouchableOpacity>))}
            </View>
          </View>

          {/* Info card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={22} color={C.primary}/>
            <Text style={styles.infoText}>Your phone will ring with a realistic full-screen call display so you can step away safely.</Text>
          </View>

          {/* Countdown display */}
          {countdown > 0 && (<View style={styles.countdownBanner}>
              <Text style={styles.countdownText}>Ringing in {countdown}s...</Text>
            </View>)}
        </View>
      </View>

      {/* Start button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.startBtn} onPress={startFakeCall}>
          <Ionicons name="call" size={20} color="#fff"/>
          <Text style={styles.startBtnText}>START FAKE CALL</Text>
        </TouchableOpacity>
      </View>
    </View>);
}
// Inline incoming call view with vibration and ringtone
function FakeIncomingCallView({ callerName, onDecline, onAccept }) {
    const player = useAudioPlayer(require('../../assets/ringtone.wav'));

    useEffect(() => {
        // Vibrate in a classic phone-ring pattern
        Vibration.vibrate([0, 800, 500], true);
        // Play looping ringtone
        (async () => {
            try {
                await setAudioModeAsync({ playsInSilentMode: true });
                player.loop = true;
                player.play();
            } catch (_) {}
        })();

        return () => {
            Vibration.cancel();
            try {
                player.pause();
            } catch (_) {}
        };
    }, [player]);

    const handleDecline = () => {
        Vibration.cancel();
        try { player.pause(); } catch (_) {}
        onDecline();
    };

    const handleAccept = () => {
        Vibration.cancel();
        try { player.pause(); } catch (_) {}
        onAccept();
    };

    return (<View style={inStyles.container}>
      <Text style={inStyles.sub}>Mobile · +91 98765 43210</Text>

      <View style={inStyles.avatarWrap}>
        <View style={inStyles.pulse}/>
        <View style={inStyles.avatar}>
          <Text style={inStyles.avatarInitial}>{callerName.charAt(0).toUpperCase()}</Text>
        </View>
      </View>

      <Text style={inStyles.name}>{callerName}</Text>
      <Text style={inStyles.incoming}>Incoming call...</Text>

      <View style={inStyles.actions}>
        <View style={inStyles.actionItem}>
          <TouchableOpacity style={[inStyles.actionBtn, { backgroundColor: '#D62839' }]} onPress={handleDecline}>
            <Ionicons name="call" size={30} color="#fff" style={{ transform: [{ rotate: '135deg' }] }}/>
          </TouchableOpacity>
          <Text style={inStyles.actionLabel}>Decline</Text>
        </View>
        <View style={inStyles.actionItem}>
          <TouchableOpacity style={[inStyles.actionBtn, { backgroundColor: '#2E9E6B' }]} onPress={handleAccept}>
            <Ionicons name="call" size={30} color="#fff"/>
          </TouchableOpacity>
          <Text style={inStyles.actionLabel}>Accept</Text>
        </View>
      </View>
    </View>);
}
// Active ongoing call view with continuous MM:SS timer until hang up
function FakeActiveCallView({ callerName, onHangUp }) {
    const [seconds, setSeconds] = useState(0);
    const [muted, setMuted] = useState(false);
    const [speaker, setSpeaker] = useState(false);

    useEffect(() => {
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, []);

    const fmtTime = (s) =>
        `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    return (
        <View style={inStyles.container}>
            <View style={{ alignItems: 'center', marginTop: 20 }}>
                <Text style={inStyles.sub}>Connected</Text>
                <Text style={[inStyles.name, { marginTop: 12 }]}>{callerName}</Text>
                <Text style={inStyles.timerText}>{fmtTime(seconds)}</Text>
            </View>

            <View style={inStyles.avatar}>
                <Text style={inStyles.avatarInitial}>{callerName.charAt(0).toUpperCase()}</Text>
            </View>

            <View style={{ width: '100%', gap: 28, alignItems: 'center' }}>
                <View style={inStyles.callControls}>
                    <TouchableOpacity
                        style={[inStyles.ctrlBtn, muted && inStyles.ctrlBtnActive]}
                        onPress={() => setMuted(!muted)}
                    >
                        <Ionicons name={muted ? 'mic-off' : 'mic'} size={24} color="#fff" />
                        <Text style={inStyles.ctrlLabel}>{muted ? 'Muted' : 'Mute'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[inStyles.ctrlBtn, speaker && inStyles.ctrlBtnActive]}
                        onPress={() => setSpeaker(!speaker)}
                    >
                        <Ionicons name={speaker ? 'volume-high' : 'volume-medium'} size={24} color="#fff" />
                        <Text style={inStyles.ctrlLabel}>Speaker</Text>
                    </TouchableOpacity>
                </View>

                <View style={inStyles.actionItem}>
                    <TouchableOpacity style={[inStyles.actionBtn, { backgroundColor: '#D62839' }]} onPress={onHangUp}>
                        <Ionicons name="call" size={30} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
                    </TouchableOpacity>
                    <Text style={inStyles.actionLabel}>End Call</Text>
                </View>
            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: C.background },
    header: { backgroundColor: C.primaryDark, backgroundImage: undefined, paddingHorizontal: 20, paddingTop: 52, paddingBottom: 24, flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.9)' },
    cardContainer: { flex: 1, padding: 20 },
    card: { backgroundColor: C.surface, borderRadius: 16, padding: 20, gap: 20, shadowColor: '#2D1B2E', shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
    fieldGroup: { gap: 6 },
    label: { fontSize: 14, fontWeight: '600', color: C.text },
    input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.outline, paddingHorizontal: 16, fontSize: 14, color: C.text },
    timerRow: { flexDirection: 'row', gap: 8 },
    timerBtn: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: C.outline, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
    timerBtnActive: { borderColor: C.primary, backgroundColor: C.primaryTint },
    timerText: { fontSize: 14, color: C.text },
    timerTextActive: { color: C.primary, fontWeight: '600' },
    infoCard: { flexDirection: 'row', backgroundColor: C.softBlush, borderRadius: 16, padding: 16, gap: 10 },
    infoText: { flex: 1, fontSize: 12, color: C.textMuted, lineHeight: 18 },
    countdownBanner: { backgroundColor: C.primaryTint, padding: 12, borderRadius: 12, alignItems: 'center' },
    countdownText: { fontSize: 14, fontWeight: '600', color: C.primary },
    footer: { paddingHorizontal: 20, paddingBottom: 36, paddingTop: 12 },
    startBtn: { height: 52, backgroundColor: C.primary, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    startBtnText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
});
const inStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2D1B2E', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 60, paddingHorizontal: 40 },
    sub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 2, marginTop: 20 },
    avatarWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
    pulse: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.1)' },
    avatar: { width: 128, height: 128, borderRadius: 64, backgroundColor: '#8B4668', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.3)' },
    avatarInitial: { fontSize: 48, fontWeight: '700', color: '#fff' },
    name: { fontSize: 32, fontWeight: '700', color: '#fff', textAlign: 'center' },
    incoming: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
    timerText: { fontSize: 20, fontWeight: '600', color: '#FFD9E2', marginTop: 6, fontVariant: ['tabular-nums'] },
    callControls: { flexDirection: 'row', justifyContent: 'center', gap: 36 },
    ctrlBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', gap: 4 },
    ctrlBtnActive: { backgroundColor: 'rgba(201,74,125,0.6)' },
    ctrlLabel: { fontSize: 11, color: '#fff' },
    actions: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', paddingBottom: 20 },
    actionItem: { alignItems: 'center', gap: 10 },
    actionBtn: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    actionLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
});

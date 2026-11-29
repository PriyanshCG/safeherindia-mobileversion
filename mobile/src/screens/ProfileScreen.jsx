// Profile screen — gradient header with editable avatar, birthday, dynamic Member since, and stats
import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const C = {
  primary: '#8B4668',
  primaryDark: '#713051',
  secondary: '#C94A7D',
  darkPlum: '#2D1B2E',
  sosRed: '#D62839',
  surface: '#FFFFFF',
  outline: '#D6C1C8',
  textMuted: '#6A5A60',
  text: '#2D1B2E',
  background: '#FAF5F8',
  softBlush: '#FFF1F3',
  outlineSubtle: '#EDDFE1',
};

// Profile screen with dynamic account creation date, profile photo, and birthday
export default function ProfileScreen({ navigation }) {
  const { user, logout, refreshUser, updateProfile } = useAuth();
  const [localPic, setLocalPic] = useState('');
  const [localBday, setLocalBday] = useState('');
  const [bdayModal, setBdayModal] = useState(false);
  const [bdayInput, setBdayInput] = useState('');

  // Refresh user stats & load local cached pic/birthday on focus
  useFocusEffect(
    useCallback(() => {
      refreshUser();
    }, [])
  );

  useEffect(() => {
    const loadExtras = async () => {
      if (!user?.id) return;
      const savedPic = await AsyncStorage.getItem(`@safeher_pic_${user.id}`);
      const savedBday = await AsyncStorage.getItem(`@safeher_bday_${user.id}`);
      setLocalPic(user.profilePic || savedPic || '');
      setLocalBday(user.birthday || savedBday || '');
    };
    loadExtras();
  }, [user?.id, user?.profilePic, user?.birthday]);

  // Pick a profile photo from device gallery
  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Needed', 'Please allow photo library access to set a profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      const uri = result.assets[0].uri;
      setLocalPic(uri);
      if (user?.id) await AsyncStorage.setItem(`@safeher_pic_${user.id}`, uri);
      try {
        await updateProfile({ profilePic: uri });
      } catch (_) {}
    }
  };

  // Save user birthday
  const handleSaveBirthday = async () => {
    const cleaned = bdayInput.trim();
    if (!cleaned) {
      Alert.alert('Required', 'Please enter your birthday (e.g. 15/08/2003).');
      return;
    }
    setLocalBday(cleaned);
    setBdayModal(false);
    if (user?.id) await AsyncStorage.setItem(`@safeher_bday_${user.id}`, cleaned);
    try {
      await updateProfile({ birthday: cleaned });
    } catch (_) {}
  };

  // Confirm and perform logout
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const initials =
    user?.name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U';

  // Dynamic "Member since" using exact account creation date, month, and year
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Just joined';

  return (
    <View style={{ flex: 1, backgroundColor: C.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
        {/* Gradient header with editable avatar */}
        <LinearGradient colors={[C.primaryDark, C.primary, C.secondary]} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.avatarWrap} onPress={handlePickPhoto} activeOpacity={0.85}>
            <View style={styles.avatarCircle}>
              {localPic ? (
                <Image source={{ uri: localPic }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarInitials}>{initials}</Text>
              )}
            </View>
            <View style={styles.camBadge}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>{user?.name || 'SafeHer User'}</Text>
          <Text style={styles.email}>{user?.email || ''}</Text>
        </LinearGradient>

        {/* Info card */}
        <View style={[styles.card, { marginTop: -24, zIndex: 10 }]}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone Number</Text>
            <Text style={styles.infoValue}>{user?.phone ? `+91 ${user.phone}` : '—'}</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => {
              setBdayInput(localBday);
              setBdayModal(true);
            }}
          >
            <Text style={styles.infoLabel}>Birthday</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.infoValue, !localBday && { color: C.primary }]}>
                {localBday || 'Add birthday'}
              </Text>
              <Ionicons name="create-outline" size={16} color={C.primary} />
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Member since</Text>
            <Text style={styles.infoValue}>{memberSince}</Text>
          </View>
        </View>

        {/* Stats card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{user?.guardianCount ?? 0}</Text>
            <Text style={styles.statLabel}>guardians</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{user?.alertCount ?? 0}</Text>
            <Text style={styles.statLabel}>alerts sent</Text>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.footerBtns}>
          <TouchableOpacity style={styles.editBtn} onPress={() => navigation.navigate('Guardians')}>
            <Text style={styles.editBtnText}>EDIT GUARDIANS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>LOGOUT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Birthday edit modal */}
      <Modal visible={bdayModal} transparent animationType="fade" onRequestClose={() => setBdayModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Your Birthday</Text>
            <Text style={styles.modalSub}>Enter your date of birth (DD/MM/YYYY)</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 15/08/2003"
              placeholderTextColor={C.textMuted}
              value={bdayInput}
              onChangeText={setBdayInput}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setBdayModal(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleSaveBirthday}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 48,
    alignItems: 'center',
    gap: 8,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    top: 52,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: { position: 'relative', marginTop: 16 },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarInitials: { fontSize: 36, fontWeight: '700', color: '#fff' },
  camBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: C.secondary,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.25 },
  email: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  card: {
    backgroundColor: C.surface,
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: C.darkPlum,
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 },
  infoLabel: { fontSize: 12, color: C.textMuted },
  infoValue: { fontSize: 14, fontWeight: '600', color: C.text },
  divider: { height: 1, backgroundColor: C.outlineSubtle },
  statsCard: {
    backgroundColor: C.softBlush,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    shadowColor: C.darkPlum,
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 2,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statNum: { fontSize: 28, fontWeight: '700', color: C.primary },
  statLabel: { fontSize: 12, color: C.textMuted },
  statDivider: { width: 1, backgroundColor: C.outlineSubtle },
  footerBtns: { paddingHorizontal: 20, marginTop: 24, gap: 12 },
  editBtn: { height: 52, backgroundColor: C.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  editBtnText: { fontSize: 14, fontWeight: '600', color: '#fff', letterSpacing: 0.6, textTransform: 'uppercase' },
  logoutBtn: {
    height: 52,
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.sosRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: { fontSize: 14, fontWeight: '600', color: C.sosRed, letterSpacing: 0.6, textTransform: 'uppercase' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(45,27,46,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  modalSub: { fontSize: 13, color: C.textMuted },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderColor: C.outline,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: C.text,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  modalCancel: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  modalCancelText: { color: C.textMuted, fontWeight: '600' },
  modalSave: { backgroundColor: C.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  modalSaveText: { color: '#fff', fontWeight: '600' },
});

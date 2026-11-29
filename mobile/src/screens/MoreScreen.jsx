import React, { useContext, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import apiClient from '../api/client';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';
// More tab menu styled after the Stitch "12. More Menu" design
export default function MoreScreen({ navigation }) {
    const { user } = useContext(AuthContext);
    const [profilePic, setProfilePic] = useState('');

    useFocusEffect(
        useCallback(() => {
            const loadPic = async () => {
                if (!user?.id) return;
                const cached = await AsyncStorage.getItem(`@safeher_pic_${user.id}`);
                setProfilePic(user.profilePic || cached || '');
            };
            loadPic();
        }, [user?.id, user?.profilePic])
    );
    // Gets current GPS quickly (lastKnown first, balanced fallback) and opens SMS with Google Maps link
    const handleShareLiveLocation = async () => {
        try {
            const [{ status }, guardiansRes, isAvailable] = await Promise.all([
                Location.requestForegroundPermissionsAsync(),
                apiClient.get('/guardians'),
                SMS.isAvailableAsync(),
            ]);
            if (status !== 'granted') {
                Alert.alert('Location Needed', 'Please allow location access to share your location.');
                return;
            }
            if (!isAvailable) {
                Alert.alert('SMS Unavailable', 'Cannot open SMS on this device.');
                return;
            }
            // Use cached location immediately if recent, otherwise fetch Balanced accuracy with 4s cap
            let loc = await Location.getLastKnownPositionAsync({ maxAge: 120000 });
            if (!loc) {
                loc = await Promise.race([
                    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Location timeout')), 4500)),
                ]);
            }
            const { latitude, longitude } = loc.coords;
            const phones = (guardiansRes.data.guardians || []).map((g) => `+91${g.phone}`);
            const link = `https://maps.google.com/?q=${latitude},${longitude}`;
            await SMS.sendSMSAsync(phones, `I'm sharing my live location with you via SafeHer India: ${link}`);
        }
        catch (error) {
            Alert.alert('Location Error', 'Unable to fetch location quickly. Make sure GPS is turned on.');
        }
    };
    const menuItems = [
        {
            title: 'Evidence Camera',
            sub: 'Capture photos & record videos locally',
            icon: 'camera',
            onPress: () => navigation.navigate('EvidenceCamera'),
        },
        {
            title: 'Fake Call',
            sub: 'Simulate an incoming call with vibration',
            icon: 'call',
            onPress: () => navigation.navigate('FakeCall'),
        },
        {
            title: 'Helplines',
            sub: 'Tap-to-call 112, 1091, 181, 100',
            icon: 'medkit',
            onPress: () => navigation.navigate('Helplines'),
        },
        {
            title: 'Wellness Hub',
            sub: 'Self-defence, travel, purse essentials & videos',
            icon: 'book',
            onPress: () => navigation.navigate('WellnessHub'),
        },
        {
            title: 'Current Affairs',
            sub: 'Live women safety news across India',
            icon: 'newspaper',
            onPress: () => navigation.navigate('CurrentAffairs'),
        },
        {
            title: 'Alert History',
            sub: 'View your past SOS alerts',
            icon: 'time',
            onPress: () => navigation.navigate('AlertHistory'),
        },
        {
            title: 'Share Live Location',
            sub: 'Send your Google Maps link via SMS',
            icon: 'share-social',
            onPress: handleShareLiveLocation,
        },
        {
            title: 'Terms and Privacy',
            sub: 'View SafeHer India terms & privacy policy',
            icon: 'document-text',
            onPress: () => navigation.navigate('Legal'),
        },
    ];
    return (<ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity style={styles.profileCard} onPress={() => navigation.navigate('Profile')}>
        <View style={styles.avatar}>
          {profilePic ? (
            <Image source={{ uri: profilePic }} style={styles.avatarImg}/>
          ) : (
            <Text style={styles.avatarText}>
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </Text>
          )}
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.profileName}>{user?.name || 'SafeHer User'}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted}/>
      </TouchableOpacity>

      {menuItems.map((item) => (<TouchableOpacity key={item.title} style={styles.card} onPress={item.onPress}>
          <View style={styles.iconBox}>
            <Ionicons name={item.icon} size={22} color={COLORS.primary}/>
          </View>
          <View style={styles.textWrap}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.sub}>{item.sub}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted}/>
        </TouchableOpacity>))}
    </ScrollView>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.md },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.blush,
        borderRadius: RADIUS.card,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: '#FFD9E2',
        ...SHADOW,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
        overflow: 'hidden',
    },
    avatarImg: { width: '100%', height: '100%' },
    avatarText: { color: COLORS.white, fontFamily: FONTS.bold, fontSize: 20 },
    profileName: { fontFamily: FONTS.bold, fontSize: 16, color: COLORS.text },
    profileEmail: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.card,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        ...SHADOW,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.blushChip,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    textWrap: { flex: 1 },
    title: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.text },
    sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});

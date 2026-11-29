import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, } from 'react-native';
import * as Contacts from 'expo-contacts/legacy';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SPACING } from '../utils/theme';
// In-app contact picker modal that reliably reads phone contacts on all Android devices
export default function ContactPickerModal({ visible, onClose, onSelect, }) {
    const [contacts, setContacts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    // Requests permission and loads contacts with phone numbers when modal opens
    const loadContacts = async () => {
        setLoading(true);
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Contacts Permission', 'SafeHer India needs contact access only to auto-fill your guardian number. You can still type it manually.');
                onClose();
                return;
            }
            const { data } = await Contacts.getContactsAsync({
                fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
                sort: Contacts.SortTypes.FirstName,
            });
            const formatted = [];
            for (const c of data) {
                const phoneList = c.phoneNumbers || [];
                const validDigits = phoneList
                    .map((p) => (p.number || '').replace(/\D/g, '').slice(-10))
                    .find((d) => d.length === 10);
                if (validDigits) {
                    formatted.push({
                        id: `${c.id || c.name || 'contact'}-${validDigits}-${formatted.length}`,
                        name: c.name || 'Unknown',
                        phone: validDigits,
                    });
                }
            }
            setContacts(formatted);
        }
        catch (error) {
            Alert.alert('Contacts Error', 'Could not load phone contacts.');
            onClose();
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        if (visible) {
            setSearch('');
            loadContacts();
        }
    }, [visible]);
    const filtered = contacts.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search.trim()));
    return (<Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Contact</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={26} color={COLORS.text}/>
          </TouchableOpacity>
        </View>

        <TextInput style={styles.search} placeholder="Search by name or number..." placeholderTextColor={COLORS.textMuted} value={search} onChangeText={setSearch}/>

        {loading ? (<ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }}/>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} ListEmptyComponent={<Text style={styles.empty}>No contacts with 10-digit mobile numbers found.</Text>} renderItem={({ item }) => (<TouchableOpacity style={styles.row} onPress={() => {
                    onSelect({ name: item.name, phone: item.phone });
                    onClose();
                }}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.phone}>+91 {item.phone}</Text>
                </View>
              </TouchableOpacity>)}/>)}
      </View>
    </Modal>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.md, paddingTop: 48 },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    title: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },
    search: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.input,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 15,
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        padding: SPACING.md,
        borderRadius: RADIUS.input,
        marginBottom: 8,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.blush,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: { color: COLORS.primary, fontWeight: '700', fontSize: 16 },
    info: { flex: 1 },
    name: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.text },
    phone: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
    empty: { textAlign: 'center', color: COLORS.textMuted, marginTop: 30 },
});

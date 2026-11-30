import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator, } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';
import ContactPickerModal from '../components/ContactPickerModal';
import { COLORS, FONTS, RADIUS, SHADOW, SPACING } from '../utils/theme';
const RELATIONSHIPS = [
    'Mother',
    'Father',
    'Sister',
    'Brother',
    'Spouse',
    'Friend',
    'Relative',
    'Other',
];
// Guardians screen: list, add (max 5), and delete emergency contacts
export default function GuardiansScreen() {
    const [guardians, setGuardians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [relationship, setRelationship] = useState('Mother');
    const [isPrimary, setIsPrimary] = useState(false);
    const [saving, setSaving] = useState(false);
    const [pickerOpen, setPickerOpen] = useState(false);
    // Fetches all guardians for the logged-in user
    const fetchGuardians = async () => {
        try {
            const res = await apiClient.get('/guardians');
            setGuardians(res.data.guardians || []);
        }
        catch (error) {
            Alert.alert('Error', 'Could not load guardians.');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchGuardians();
    }, []);
    // Opens the in-app contact picker modal
    const handlePickContact = () => {
        setPickerOpen(true);
    };
    // Validates and saves a new guardian (blocks duplicates)
    const handleAddGuardian = async () => {
        const cleanedPhone = phone.replace(/\D/g, '').slice(-10);
        if (!name.trim()) {
            Alert.alert('Validation', 'Please enter guardian name.');
            return;
        }
        if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
            Alert.alert('Validation', 'Enter a valid 10-digit Indian mobile number.');
            return;
        }
        if (guardians.some((g) => g.phone === cleanedPhone)) {
            Alert.alert('Duplicate Contact', 'This contact is already in your guardian network.');
            return;
        }
        setSaving(true);
        try {
            await apiClient.post('/guardians', {
                name: name.trim(),
                phone: phone.trim(),
                relationship,
                isPrimary,
            });
            setName('');
            setPhone('');
            setRelationship('Mother');
            setIsPrimary(false);
            setShowForm(false);
            await fetchGuardians();
        }
        catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Could not add guardian.');
        }
        finally {
            setSaving(false);
        }
    };
    // Confirms and deletes a guardian
    const handleDelete = (guardian) => {
        Alert.alert('Remove Guardian', `Remove ${guardian.name} from your network?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Remove',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await apiClient.delete(`/guardians/${guardian._id}`);
                        await fetchGuardians();
                    }
                    catch (error) {
                        Alert.alert('Error', 'Could not remove guardian.');
                    }
                },
            },
        ]);
    };
    const atLimit = guardians.length >= 5;
    return (<View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.countText}>{guardians.length} / 5 Guardians Added</Text>
        <TouchableOpacity style={[styles.addToggleBtn, atLimit && styles.disabledBtn]} onPress={() => setShowForm(!showForm)} disabled={atLimit}>
          <Ionicons name={showForm ? 'close' : 'add'} size={18} color={COLORS.white}/>
          <Text style={styles.addToggleText}>
            {atLimit ? 'Max 5' : showForm ? 'Close' : 'Add Guardian'}
          </Text>
        </TouchableOpacity>
      </View>

      {showForm ? (<View style={styles.formCard}>
          <TouchableOpacity style={styles.pickBtn} onPress={handlePickContact}>
            <Ionicons name="person-add-outline" size={16} color={COLORS.primary}/>
            <Text style={styles.pickText}>Pick from Phone Contacts</Text>
          </TouchableOpacity>

          <TextInput style={styles.input} placeholder="Guardian Name" placeholderTextColor={COLORS.textMuted} value={name} onChangeText={setName}/>

          <View style={styles.phoneRow}>
            <View style={styles.prefixBox}>
              <Text style={styles.prefixText}>+91</Text>
            </View>
            <TextInput style={styles.phoneInput} placeholder="10-digit number" placeholderTextColor={COLORS.textMuted} keyboardType="number-pad" maxLength={10} value={phone} onChangeText={(val) => setPhone(val.replace(/[^0-9]/g, ''))}/>
          </View>

          <View style={styles.relSection}>
            <Text style={styles.relLabel}>Relationship</Text>
            <View style={styles.relChips}>
              {RELATIONSHIPS.map((rel) => {
                const active = relationship === rel;
                return (
                  <TouchableOpacity
                    key={rel}
                    style={[styles.relChip, active && styles.relChipActive]}
                    onPress={() => setRelationship(rel)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.relChipText, active && styles.relChipTextActive]}>
                      {rel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity style={styles.primaryRow} onPress={() => setIsPrimary(!isPrimary)}>
            <Ionicons name={isPrimary ? 'checkbox' : 'square-outline'} size={20} color={COLORS.primary}/>
            <Text style={styles.primaryLabel}>Set as Primary Emergency Contact</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveBtn} onPress={handleAddGuardian} disabled={saving}>
            {saving ? (<ActivityIndicator color={COLORS.white}/>) : (<Text style={styles.saveText}>SAVE GUARDIAN</Text>)}
          </TouchableOpacity>
        </View>) : null}

      {loading ? (<ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 30 }}/>) : (<FlatList data={guardians} keyExtractor={(item) => item._id} contentContainerStyle={styles.list} ListEmptyComponent={<Text style={styles.emptyText}>
              No guardians yet. Tap "Add Guardian" above to stay protected.
            </Text>} renderItem={({ item }) => (<View style={styles.card}>
              <View style={styles.cardLeft}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{item.name}</Text>
                  {item.isPrimary ? (<View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>PRIMARY</Text>
                    </View>) : null}
                </View>
                <Text style={styles.meta}>
                  {item.relationship} • +91 {item.phone}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handleDelete(item)}>
                <Ionicons name="trash-outline" size={22} color={COLORS.sosRed}/>
              </TouchableOpacity>
            </View>)}/>)}
      <ContactPickerModal visible={pickerOpen} onClose={() => setPickerOpen(false)} onSelect={(c) => {
            const pickedPhone = c.phone.replace(/\D/g, '').slice(-10);
            if (guardians.some((g) => g.phone === pickedPhone)) {
                Alert.alert('Duplicate Contact', `${c.name} (+91 ${pickedPhone}) is already in your guardian network.`);
                return;
            }
            setName(c.name);
            setPhone(pickedPhone);
        }}/>
    </View>);
}
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.md },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
    },
    countText: { fontFamily: FONTS.bold, fontSize: 14, color: COLORS.text },
    addToggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: RADIUS.button,
    },
    disabledBtn: { backgroundColor: COLORS.disabled },
    addToggleText: { color: COLORS.white, fontWeight: '700', marginLeft: 4, fontSize: 13 },
    formCard: {
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.card,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        ...SHADOW,
    },
    pickBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.blush,
        paddingVertical: 10,
        borderRadius: RADIUS.input,
        marginBottom: SPACING.sm,
    },
    pickText: { color: COLORS.primary, fontWeight: '700', marginLeft: 6, fontSize: 13 },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.input,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: SPACING.sm,
        color: COLORS.text,
    },
    phoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: RADIUS.input,
        overflow: 'hidden',
        marginBottom: SPACING.sm,
    },
    prefixBox: {
        backgroundColor: COLORS.blush,
        paddingHorizontal: 12,
        paddingVertical: 11,
        borderRightWidth: 1,
        borderRightColor: COLORS.border,
    },
    prefixText: { color: COLORS.primary, fontWeight: '700' },
    phoneInput: { flex: 1, paddingHorizontal: 10, paddingVertical: 10, color: COLORS.text },
    relSection: { marginBottom: SPACING.sm },
    relLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
    relChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    relChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: COLORS.blush,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    relChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    relChipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
    relChipTextActive: { color: COLORS.white },
    primaryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
    primaryLabel: { marginLeft: 8, color: COLORS.text, fontSize: 13 },
    saveBtn: {
        backgroundColor: COLORS.primary,
        borderRadius: RADIUS.button,
        paddingVertical: 12,
        alignItems: 'center',
    },
    saveText: { color: COLORS.white, fontWeight: '700' },
    list: { paddingBottom: 30 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: RADIUS.card,
        padding: SPACING.md,
        marginBottom: SPACING.sm,
        ...SHADOW,
    },
    cardLeft: { flex: 1 },
    nameRow: { flexDirection: 'row', alignItems: 'center' },
    name: { fontFamily: FONTS.bold, fontSize: 15, color: COLORS.text },
    primaryBadge: {
        backgroundColor: COLORS.blush,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginLeft: 8,
    },
    primaryBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.accent },
    meta: { fontSize: 13, color: COLORS.textMuted, marginTop: 3 },
    emptyText: { textAlign: 'center', color: COLORS.textMuted, marginTop: 30 },
});

// Evidence Camera screen — redesigned camera + structured gallery + share to selected guardians
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  FlatList,
  Modal,
  ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { VideoView, useVideoPlayer } from 'expo-video';
import * as Sharing from 'expo-sharing';
import * as SMS from 'expo-sms';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';

const GALLERY_KEY = '@safeher_evidence_gallery';

const C = {
  primary: '#8B4668',
  secondary: '#C94A7D',
  darkPlum: '#2D1B2E',
  bg: '#FAF5F8',
  surface: '#FFFFFF',
  text: '#2D1B2E',
  textMuted: '#6A5A60',
  softBlush: '#FFF1F3',
  outline: '#EDDFE1',
  sosRed: '#D62839',
};

// Video preview sub-component using expo-video
function EvidenceVideoPlayer({ uri }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
  });
  return <VideoView player={player} style={styles.previewMedia} nativeControls />;
}

// Evidence camera screen with persistent gallery and guardian sharing
export default function EvidenceCameraScreen({ navigation }) {
  const [camPerm, requestCamPerm] = useCameraPermissions();
  const [micPerm, requestMicPerm] = useMicrophonePermissions();
  const [facing, setFacing] = useState('back');
  const [mode, setMode] = useState('photo');
  const [torchOn, setTorchOn] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const [gallery, setGallery] = useState([]);
  const [showGallery, setShowGallery] = useState(false);
  const [filter, setFilter] = useState('all'); // all | photo | video
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedMediaIds, setSelectedMediaIds] = useState([]);

  const [guardians, setGuardians] = useState([]);
  const [selectedGuardianIds, setSelectedGuardianIds] = useState([]);

  const cameraRef = useRef(null);
  const timerRef = useRef(null);

  // Request permissions and load saved gallery + guardians
  useEffect(() => {
    if (!camPerm?.granted) requestCamPerm();
    if (!micPerm?.granted) requestMicPerm();
    loadGallery();
    loadGuardians();
  }, []);

  useEffect(() => {
    if (recording) {
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [recording]);

  // Load saved photos & videos from AsyncStorage
  const loadGallery = async () => {
    try {
      const raw = await AsyncStorage.getItem(GALLERY_KEY);
      if (raw) setGallery(JSON.parse(raw));
    } catch (_) {}
  };

  // Load user's guardians for sharing evidence
  const loadGuardians = async () => {
    try {
      const res = await apiClient.get('/guardians');
      const list = res.data.guardians || [];
      setGuardians(list);
      setSelectedGuardianIds(list.map((g) => g._id));
    } catch (_) {}
  };

  // Save a newly captured photo or video to the gallery
  const saveToGallery = async (uri, type) => {
    const entry = {
      id: `${Date.now()}`,
      uri,
      type,
      createdAt: new Date().toISOString(),
    };
    const updated = [entry, ...gallery];
    setGallery(updated);
    await AsyncStorage.setItem(GALLERY_KEY, JSON.stringify(updated));
  };

  // Delete an item from the gallery
  const deleteItem = (item) => {
    Alert.alert('Delete Evidence', 'Remove this item from your local evidence gallery?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = gallery.filter((g) => g.id !== item.id);
          setGallery(updated);
          await AsyncStorage.setItem(GALLERY_KEY, JSON.stringify(updated));
          setSelectedItem(null);
        },
      },
    ]);
  };

  // Toggle guardian selection for sending evidence
  const toggleGuardian = (id) => {
    setSelectedGuardianIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Toggle media item selection in multi-select gallery mode
  const toggleMediaSelect = (id) => {
    setSelectedMediaIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Share multiple selected photos/videos together
  const handleShareMultiple = async () => {
    const items = gallery.filter((g) => selectedMediaIds.includes(g.id));
    if (items.length === 0) return;
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Unavailable', 'File sharing is not available on this device.');
        return;
      }
      for (const item of items) {
        await Sharing.shareAsync(item.uri, {
          dialogTitle: `Share Evidence (${items.length} selected)`,
        });
      }
    } catch (_) {
      Alert.alert('Share Failed', 'Could not share selected evidence files.');
    }
  };

  // Delete multiple selected items
  const handleDeleteMultiple = () => {
    if (selectedMediaIds.length === 0) return;
    Alert.alert('Delete Selected', `Remove ${selectedMediaIds.length} item(s) from gallery?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = gallery.filter((g) => !selectedMediaIds.includes(g.id));
          setGallery(updated);
          await AsyncStorage.setItem(GALLERY_KEY, JSON.stringify(updated));
          setSelectedMediaIds([]);
          setSelectMode(false);
        },
      },
    ]);
  };

  // Share actual photo/video file via system share sheet (WhatsApp, etc.)
  const handleShareFile = async (item) => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Unavailable', 'File sharing is not available on this device.');
        return;
      }
      await Sharing.shareAsync(item.uri, {
        dialogTitle: 'Send Evidence to Selected Guardians',
      });
    } catch (_) {
      Alert.alert('Share Failed', 'Could not share this file.');
    }
  };

  // Send SMS alert to selected guardians referencing the captured evidence
  const handleNotifyGuardians = async (item) => {
    const chosen = guardians.filter((g) => selectedGuardianIds.includes(g._id));
    if (chosen.length === 0) {
      Alert.alert('Select Guardians', 'Please select at least one guardian to notify.');
      return;
    }
    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('SMS Unavailable', 'SMS is not available on this device. Use "Share File" instead.');
      return;
    }
    const phones = chosen.map((g) => `+91${g.phone}`);
    const timeStr = new Date(item.createdAt).toLocaleString('en-IN');
    await SMS.sendSMSAsync(
      phones,
      `SafeHer India Evidence Alert: I captured ${item.type} evidence at ${timeStr}. Please check on me.`
    );
  };

  // Format recording timer MM:SS
  const fmt = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Capture photo or start/stop video recording
  const toggleCapture = async () => {
    if (!cameraRef.current) return;
    if (mode === 'video') {
      if (recording) {
        cameraRef.current.stopRecording();
        setRecording(false);
        setElapsed(0);
      } else {
        setRecording(true);
        try {
          const video = await cameraRef.current.recordAsync();
          if (video?.uri) {
            await saveToGallery(video.uri, 'video');
            Alert.alert('Video Saved', 'Recorded video added to your Evidence Gallery.');
          }
        } catch (_) {
          setRecording(false);
          Alert.alert('Recording Error', 'Please grant microphone & camera permission to record video.');
        }
      }
    } else {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.75 });
        if (photo?.uri) {
          await saveToGallery(photo.uri, 'photo');
          Alert.alert('Photo Saved', 'Captured photo added to your Evidence Gallery.');
        }
      } catch (_) {
        Alert.alert('Capture Error', 'Could not take photo.');
      }
    }
  };

  if (!camPerm) return <View style={{ flex: 1, backgroundColor: '#1C1B1D' }} />;
  if (!camPerm.granted) {
    return (
      <View style={styles.permissionBox}>
        <Ionicons name="camera-outline" size={48} color="#fff" />
        <Text style={styles.permissionText}>Camera permission required</Text>
        <TouchableOpacity onPress={requestCamPerm} style={styles.grantBtn}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const filteredGallery = gallery.filter((i) => (filter === 'all' ? true : i.type === filter));
  const latestItem = gallery[0];

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        mode={mode === 'photo' ? 'picture' : 'video'}
        enableTorch={torchOn}
        flash={torchOn ? 'on' : 'off'}
        zoom={zoom}
      />
      <View style={styles.topOverlay} />

      {/* Top controls */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={22} color="#fff" />
        </TouchableOpacity>

        {recording ? (
          <View style={styles.recBadge}>
            <View style={styles.recDot} />
            <Text style={styles.recTimer}>{fmt(elapsed)}</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.iconBtn, torchOn && { backgroundColor: '#FBC02D', borderColor: '#FBC02D' }]}
            onPress={() => setTorchOn(!torchOn)}
          >
            <Ionicons name={torchOn ? 'flash' : 'flash-off'} size={20} color={torchOn ? '#2D1B2E' : '#fff'} />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.galleryPill} onPress={() => setShowGallery(true)}>
          <Ionicons name="images-outline" size={16} color="#fff" />
          <Text style={styles.galleryPillText}>Gallery ({gallery.length})</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom controls */}
      <View style={styles.bottomBar}>
        {/* Zoom In / Zoom Out toggle */}
        <View style={styles.zoomRow}>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setZoom((z) => Math.max(0, Number((z - 0.25).toFixed(2))))}
          >
            <Ionicons name="remove" size={18} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.zoomLabel}>{`${(1 + zoom * 3).toFixed(1)}x`}</Text>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setZoom((z) => Math.min(1, Number((z + 0.25).toFixed(2))))}
          >
            <Ionicons name="add" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.modeToggle}>
          {['photo', 'video'].map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
              onPress={() => !recording && setMode(m)}
            >
              <Text style={[styles.modeBtnText, mode === m && { color: '#2D1B2E', fontWeight: '700' }]}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.captureRow}>
          <TouchableOpacity style={styles.thumbnail} onPress={() => setShowGallery(true)}>
            {latestItem ? (
              <Image source={{ uri: latestItem.uri }} style={styles.thumbImg} />
            ) : (
              <Ionicons name="images-outline" size={24} color="rgba(255,255,255,0.7)" />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.shutter} onPress={toggleCapture}>
            <View style={[styles.shutterInner, { backgroundColor: mode === 'video' ? C.sosRed : '#fff' }]}>
              {recording ? (
                <View style={styles.stopSquare} />
              ) : mode === 'video' ? (
                <View style={styles.recCircle} />
              ) : (
                <Ionicons name="camera" size={26} color={C.darkPlum} />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
          >
            <Ionicons name="camera-reverse-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Structured Evidence Gallery Modal */}
      <Modal visible={showGallery} animationType="slide" onRequestClose={() => setShowGallery(false)}>
        <View style={styles.galContainer}>
          <View style={styles.galHeader}>
            <TouchableOpacity
              style={styles.galBack}
              onPress={() => {
                setSelectMode(false);
                setSelectedMediaIds([]);
                setShowGallery(false);
              }}
            >
              <Ionicons name="arrow-back" size={22} color={C.text} />
            </TouchableOpacity>
            <Text style={styles.galTitle}>
              {selectMode ? `${selectedMediaIds.length} Selected` : 'Evidence Gallery'}
            </Text>
            {gallery.length > 0 ? (
              <TouchableOpacity
                style={styles.selectToggleBtn}
                onPress={() => {
                  setSelectMode((m) => !m);
                  setSelectedMediaIds([]);
                }}
              >
                <Text style={styles.selectToggleText}>{selectMode ? 'Cancel' : 'Select'}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.galCount}>0 items</Text>
            )}
          </View>

          {/* Filter tabs */}
          <View style={styles.filterRow}>
            {[
              { key: 'all', label: 'All' },
              { key: 'photo', label: 'Photos' },
              { key: 'video', label: 'Videos' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
                onPress={() => setFilter(f.key)}
              >
                <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={filteredGallery}
            numColumns={2}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.gridContent}
            columnWrapperStyle={{ gap: 12 }}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="folder-open-outline" size={48} color={C.textMuted} />
                <Text style={styles.emptyTitle}>No evidence captured yet</Text>
                <Text style={styles.emptySub}>
                  Take a photo or record a video — it will appear here ready to send to your guardians.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const isSelected = selectedMediaIds.includes(item.id);
              return (
                <TouchableOpacity
                  style={[styles.gridCard, isSelected && styles.gridCardSelected]}
                  activeOpacity={0.85}
                  onLongPress={() => {
                    if (!selectMode) setSelectMode(true);
                    toggleMediaSelect(item.id);
                  }}
                  onPress={() => {
                    if (selectMode) toggleMediaSelect(item.id);
                    else setSelectedItem(item);
                  }}
                >
                  <Image source={{ uri: item.uri }} style={styles.gridImg} />
                  <View style={styles.typeBadge}>
                    <Ionicons
                      name={item.type === 'video' ? 'videocam' : 'camera'}
                      size={12}
                      color="#fff"
                    />
                    <Text style={styles.typeBadgeText}>
                      {item.type === 'video' ? 'VIDEO' : 'PHOTO'}
                    </Text>
                  </View>
                  {selectMode && (
                    <View style={[styles.checkCircle, isSelected && styles.checkCircleActive]}>
                      {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                    </View>
                  )}
                  <View style={styles.gridFooter}>
                    <Text style={styles.gridDate} numberOfLines={1}>
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />

          {selectMode && selectedMediaIds.length > 0 && (
            <View style={styles.multiBar}>
              <TouchableOpacity style={styles.multiShareBtn} onPress={handleShareMultiple}>
                <Ionicons name="share-social-outline" size={18} color="#fff" />
                <Text style={styles.multiShareText}>
                  Share Selected ({selectedMediaIds.length})
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.multiDelBtn} onPress={handleDeleteMultiple}>
                <Ionicons name="trash-outline" size={18} color={C.sosRed} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Preview & Send to Selected Guardians Modal */}
        <Modal
          visible={Boolean(selectedItem)}
          animationType="slide"
          onRequestClose={() => setSelectedItem(null)}
        >
          {selectedItem && (
            <ScrollView style={styles.prevContainer} contentContainerStyle={{ paddingBottom: 40 }}>
              <View style={styles.galHeader}>
                <TouchableOpacity style={styles.galBack} onPress={() => setSelectedItem(null)}>
                  <Ionicons name="close" size={22} color={C.text} />
                </TouchableOpacity>
                <Text style={styles.galTitle}>
                  {selectedItem.type === 'video' ? 'Video Evidence' : 'Photo Evidence'}
                </Text>
                <TouchableOpacity onPress={() => deleteItem(selectedItem)}>
                  <Ionicons name="trash-outline" size={22} color={C.sosRed} />
                </TouchableOpacity>
              </View>

              {selectedItem.type === 'video' ? (
                <EvidenceVideoPlayer uri={selectedItem.uri} />
              ) : (
                <Image source={{ uri: selectedItem.uri }} style={styles.previewMedia} resizeMode="contain" />
              )}

              <View style={styles.guardianSection}>
                <Text style={styles.secTitle}>Select Guardians to Send Evidence</Text>
                {guardians.length === 0 ? (
                  <Text style={styles.emptySub}>No guardians added yet. Add contacts in Guardian Network.</Text>
                ) : (
                  guardians.map((g) => {
                    const checked = selectedGuardianIds.includes(g._id);
                    return (
                      <TouchableOpacity
                        key={g._id}
                        style={[styles.gRow, checked && styles.gRowActive]}
                        onPress={() => toggleGuardian(g._id)}
                      >
                        <Ionicons
                          name={checked ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={checked ? C.primary : C.textMuted}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.gName}>{g.name}</Text>
                          <Text style={styles.gPhone}>{g.relationship} · +91 {g.phone}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}

                <View style={styles.shareBtns}>
                  <TouchableOpacity
                    style={styles.primaryShareBtn}
                    onPress={() => handleShareFile(selectedItem)}
                  >
                    <Ionicons name="share-social-outline" size={20} color="#fff" />
                    <Text style={styles.primaryShareText}>SEND MEDIA FILE</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.smsShareBtn}
                    onPress={() => handleNotifyGuardians(selectedItem)}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={20} color={C.primary} />
                    <Text style={styles.smsShareText}>ALERT SELECTED GUARDIANS VIA SMS</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          )}
        </Modal>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1C1B1D' },
  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0, height: 140, backgroundColor: 'rgba(28,27,29,0.55)' },
  topBar: { position: 'absolute', top: 52, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(28,27,29,0.6)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  recBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(214,40,57,0.9)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  recTimer: { fontSize: 14, fontWeight: '600', color: '#fff', fontVariant: ['tabular-nums'] },
  encBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(28,27,29,0.65)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  encText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  galleryPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: C.primary },
  galleryPillText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 36, paddingTop: 16, paddingHorizontal: 20, alignItems: 'center', gap: 18, backgroundColor: 'rgba(28,27,29,0.88)' },
  zoomRow: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  zoomBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  zoomLabel: { color: '#fff', fontSize: 12, fontWeight: '700', minWidth: 34, textAlign: 'center' },
  modeToggle: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999, padding: 4 },
  modeBtn: { paddingHorizontal: 24, paddingVertical: 6, borderRadius: 999 },
  modeBtnActive: { backgroundColor: '#fff' },
  modeBtnText: { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  captureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingHorizontal: 16 },
  thumbnail: { width: 52, height: 52, borderRadius: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)', backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImg: { width: '100%', height: '100%' },
  shutter: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 22, height: 22, borderRadius: 3, backgroundColor: '#fff' },
  recCircle: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.sosRed },
  permissionBox: { flex: 1, backgroundColor: '#1C1B1D', alignItems: 'center', justifyContent: 'center', gap: 16 },
  permissionText: { color: '#fff', fontSize: 16 },
  grantBtn: { backgroundColor: C.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 14 },

  galContainer: { flex: 1, backgroundColor: C.bg },
  galHeader: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.outline },
  galBack: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.softBlush, alignItems: 'center', justifyContent: 'center' },
  galTitle: { fontSize: 20, fontWeight: '700', color: C.text },
  galCount: { fontSize: 12, fontWeight: '600', color: C.primary },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 999, backgroundColor: C.surface, borderWidth: 1, borderColor: C.outline },
  filterChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  filterText: { fontSize: 12, fontWeight: '600', color: C.textMuted },
  filterTextActive: { color: '#fff' },
  gridContent: { padding: 16, gap: 12 },
  gridCard: { flex: 1, maxWidth: '48.5%', backgroundColor: C.surface, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.outline },
  gridCardSelected: { borderColor: C.primary, borderWidth: 2.5 },
  selectToggleBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: C.softBlush },
  selectToggleText: { fontSize: 12, fontWeight: '700', color: C.primary },
  checkCircle: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#fff', backgroundColor: 'rgba(45,27,46,0.5)', alignItems: 'center', justifyContent: 'center' },
  checkCircleActive: { backgroundColor: C.primary, borderColor: C.primary },
  multiBar: { flexDirection: 'row', gap: 10, padding: 16, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.outline },
  multiShareBtn: { flex: 1, height: 48, borderRadius: 12, backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  multiShareText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  multiDelBtn: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
  gridImg: { width: '100%', height: 150, backgroundColor: '#2D1B2E' },
  typeBadge: { position: 'absolute', top: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(45,27,46,0.78)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  typeBadgeText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  gridFooter: { padding: 8 },
  gridDate: { fontSize: 11, color: C.textMuted, fontWeight: '500' },
  emptyBox: { alignItems: 'center', paddingTop: 64, paddingHorizontal: 32, gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  emptySub: { fontSize: 13, color: C.textMuted, textAlign: 'center', lineHeight: 19 },

  prevContainer: { flex: 1, backgroundColor: C.bg },
  previewMedia: { width: '100%', height: 320, backgroundColor: '#1C1B1D' },
  guardianSection: { padding: 20, gap: 12 },
  secTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  gRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.outline },
  gRowActive: { borderColor: C.primary, backgroundColor: C.softBlush },
  gName: { fontSize: 14, fontWeight: '700', color: C.text },
  gPhone: { fontSize: 12, color: C.textMuted },
  shareBtns: { gap: 10, marginTop: 8 },
  primaryShareBtn: { height: 50, backgroundColor: C.primary, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primaryShareText: { color: '#fff', fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  smsShareBtn: { height: 50, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  smsShareText: { color: C.primary, fontWeight: '700', fontSize: 13, letterSpacing: 0.4 },
});

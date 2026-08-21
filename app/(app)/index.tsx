import { useIsFocused } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScan } from '@/providers/scan-provider';

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const isFocused = useIsFocused();
  const { setScan } = useScan();

  async function takePhoto() {
    if (!cameraRef.current || !ready || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.45 });
      if (!photo?.base64) throw new Error('The camera did not return image data.');
      setScan({ imageUri: photo.uri, imageBase64: photo.base64, imageWidth: photo.width, imageHeight: photo.height, books: [], picks: [], mode: 'taste', mood: '' });
      router.push('/result');
    } catch (error) {
      Alert.alert('Could not take photo', error instanceof Error ? error.message : 'Please try again.');
    } finally { setCapturing(false); }
  }

  if (!permission) return <View style={styles.permissionPage} />;
  if (!permission.granted) return (
    <View style={styles.permissionPage}>
      <Text style={styles.permissionTitle}>A quiet look at your shelf</Text>
      <Text style={styles.permissionText}>Camera access is used only for the photo you choose. The image is not saved to a library or history.</Text>
      <Pressable onPress={requestPermission} style={styles.permissionButton}><Text style={styles.permissionButtonText}>Allow camera</Text></Pressable>
    </View>
  );
  return (
    <View style={styles.page}>
      {isFocused && <CameraView facing="back" onCameraReady={() => setReady(true)} ref={cameraRef} style={StyleSheet.absoluteFill} />}
      <SafeAreaView pointerEvents="box-none" style={styles.overlay}>
        <View style={styles.topBar}><View><Text style={styles.brand}>SHELF WHISPER</Text><Text style={styles.guide}>Fill the frame with book spines.</Text></View><Pressable onPress={() => router.push('/profile')} style={styles.profileButton}><Text style={styles.profileButtonText}>Taste</Text></Pressable></View>
        <View style={styles.bottomBar}><Pressable disabled={!ready || capturing} onPress={takePhoto} style={({ pressed }) => [styles.shutterOuter, pressed && styles.shutterPressed]}>{capturing ? <ActivityIndicator color="#36594b" /> : <View style={styles.shutterInner} />}</Pressable><Text style={styles.captureHint}>Photograph shelf</Text></View>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  page: { backgroundColor: '#111', flex: 1 }, overlay: { flex: 1, justifyContent: 'space-between' },
  topBar: { backgroundColor: 'rgba(18,22,19,.62)', flexDirection: 'row', justifyContent: 'space-between', padding: 18 }, brand: { color: '#f5f1e8', fontSize: 12, fontWeight: '800', letterSpacing: 2 }, guide: { color: '#e0ddd5', fontSize: 13, marginTop: 5 },
  profileButton: { borderColor: '#e9e2d3', borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 }, profileButtonText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  bottomBar: { alignItems: 'center', backgroundColor: 'rgba(18,22,19,.64)', paddingBottom: 18, paddingTop: 15 }, shutterOuter: { alignItems: 'center', backgroundColor: '#eee8da', borderRadius: 38, height: 76, justifyContent: 'center', width: 76 }, shutterInner: { backgroundColor: '#36594b', borderRadius: 27, height: 54, width: 54 }, shutterPressed: { opacity: .8, transform: [{ scale: .96 }] }, captureHint: { color: '#eee8da', fontSize: 12, marginTop: 7 },
  permissionPage: { alignItems: 'center', backgroundColor: '#f5f1e8', flex: 1, justifyContent: 'center', padding: 34 }, permissionTitle: { color: '#20251f', fontSize: 28, fontWeight: '600', textAlign: 'center' }, permissionText: { color: '#62665f', fontSize: 16, lineHeight: 24, marginTop: 14, textAlign: 'center' }, permissionButton: { backgroundColor: '#36594b', borderRadius: 12, marginTop: 28, paddingHorizontal: 24, paddingVertical: 14 }, permissionButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

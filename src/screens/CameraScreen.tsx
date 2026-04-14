import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Animated, Dimensions, Alert, PermissionsAndroid, Platform } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import RNFS from 'react-native-fs';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiAbsenMasuk, apiAbsenKeluar } from '../services/api';

const { width } = Dimensions.get('window');
const OVAL_SIZE = width * 0.75;

export default function CameraScreen({ route, navigation }: any) {
  const { type, pegawai_id, absensi_id } = route.params;
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const cameraRef = useRef<Camera>(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText] = useState('Posisikan Wajah ke Tengah Oval');
  const [statusStep, setStatusStep] = useState<'idle'|'ready'|'capturing'|'verifying'|'submitting'|'rejected'>('idle');
  const [location, setLocation] = useState<{lat?: string, lng?: string}>({});

  const glowAnim = useRef(new Animated.Value(0)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (!hasPermission) requestPermission();
    const requestLocationPermission = async () => {
      try {
        if (Platform.OS === 'android') {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
              title: "Izin Lokasi Absensi",
              message: "Aplikasi membutuhkan izin lokasi untuk mencatat titik presensi Anda.",
              buttonNeutral: "Nanti",
              buttonNegative: "Batal",
              buttonPositive: "Izinkan"
            }
          );
          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            Geolocation.getCurrentPosition(
              pos => setLocation({ lat: String(pos.coords.latitude), lng: String(pos.coords.longitude) }),
              error => console.log('Geolocation error:', error),
              { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
            );
          } else {
            console.log("Location permission denied");
          }
        } else {
          Geolocation.getCurrentPosition(
            pos => setLocation({ lat: String(pos.coords.latitude), lng: String(pos.coords.longitude) }),
            error => console.log('Geolocation error:', error),
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
          );
        }
      } catch (err) {
        console.warn(err);
      }
    };

    requestLocationPermission();

    // Auto-ready setelah 2 detik (posisikan wajah)
    const timer = setTimeout(() => {
      setStatusStep('ready');
      setStatusText('✅ Wajah Terdeteksi — Tekan Validasi Wajah');
      animRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
          Animated.timing(glowAnim, { toValue: 0, duration: 800, useNativeDriver: false }),
        ])
      );
      animRef.current.start();
    }, 2000);

    return () => {
      clearTimeout(timer);
      animRef.current?.stop();
    };
  }, []);

  const handleCapture = async () => {
    if (!cameraRef.current) {
      Alert.alert('Error', 'Kamera tidak siap, coba lagi.');
      return;
    }

    // Step 1: Ambil foto DULU sebelum apapun (kamera harus masih aktif)
    setStatusText('📸 Mengambil foto wajah...');
    let base64 = '';
    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      base64 = await RNFS.readFile(photo.path, 'base64');
    } catch (e: any) {
      console.error('takePhoto error:', e);
      setStatusText('⚠️ Gagal mengambil foto, coba lagi.');
      Alert.alert('Error', 'Gagal mengambil foto: ' + e.message);
      return;
    }

    // Step 2: Setelah foto berhasil, proses ke server
    setIsProcessing(true);
    setStatusStep('verifying');
    setStatusText('🔍 Memverifikasi identitas wajah...');

    try {
      if (type === 'masuk') {
        setStatusText('⏳ Mengirim & memverifikasi ke server...');
        const res = await apiAbsenMasuk(pegawai_id, base64, location.lat, location.lng);
        if (res.success) {
          await AsyncStorage.setItem('absensi_id', String(res.data.id));
          navigation.replace('Success', { title: 'Absen Masuk Berhasil! ✅', message: res.message });
        } else {
          setStatusStep('rejected');
          const isFaceRejected = res.message && (res.message.toLowerCase().includes('wajah') || res.message.toLowerCase().includes('dikenali'));
          setStatusText(isFaceRejected ? '❌ Wajah Tidak Dikenali' : '❌ ' + res.message);
          Alert.alert(
            isFaceRejected ? '🚫 Wajah Tidak Cocok' : 'Gagal Absen',
            res.message || 'Absensi gagal, coba lagi.',
            [{ text: 'Coba Lagi', onPress: resetToReady }]
          );
        }
      } else {
        setStatusText('⏳ Mengirim absen keluar...');
        const res = await apiAbsenKeluar(absensi_id, base64);
        if (res.success) {
          await AsyncStorage.removeItem('absensi_id');
          navigation.replace('Success', { title: 'Absen Keluar Berhasil! ✅', message: res.message });
        } else {
          setStatusStep('rejected');
          setStatusText('❌ ' + (res.message || 'Absensi keluar gagal'));
          Alert.alert('Gagal', res.message || 'Absensi gagal, coba lagi.',
            [{ text: 'Coba Lagi', onPress: resetToReady }]
          );
        }
      }
    } catch (e: any) {
      console.error('handleCapture error:', e);
      setStatusStep('idle');
      setStatusText('⚠️ Terjadi kesalahan, coba lagi.');
      Alert.alert('Error', e.message);
    }

    setIsProcessing(false);
  };

  const resetToReady = () => {
    setStatusStep('ready');
    setStatusText('✅ Wajah Terdeteksi — Tekan Validasi Wajah');
    setIsProcessing(false);
  };

  const isReady = statusStep === 'ready';
  const isRejected = statusStep === 'rejected';

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      isRejected ? 'rgba(239,68,68,0.5)' : 'rgba(56,189,248,0.5)',
      isRejected ? 'rgba(239,68,68,1)' : (isReady ? 'rgba(16,185,129,1)' : 'rgba(56,189,248,1)')
    ]
  });

  if (!hasPermission) return <View style={styles.center}><Text style={{color:'white'}}>Meminta Izin Kamera...</Text></View>;
  if (!device) return <View style={styles.center}><Text style={{color:'white'}}>Kamera Tidak Tersedia</Text></View>;

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        device={device}
        isActive={true}
        style={StyleSheet.absoluteFill}
        photo={true}
      />
      
      {/* Dark overlay */}
      <View style={styles.darkOverlay} pointerEvents="none" />

      {/* Top title */}
      <View style={styles.topContainer} pointerEvents="none">
         <Text style={styles.headerTitle}>{type === 'masuk' ? 'Absen Masuk' : 'Absen Keluar'}</Text>
         <Text style={styles.headerSub}>Sistem Verifikasi Wajah</Text>
      </View>
      
      {/* Face guide oval */}
      <View style={styles.cameraBox} pointerEvents="none">
         <Animated.View style={[styles.oval, { borderColor }]} />
         {isProcessing && (
           <View style={styles.processingBadge}>
             <ActivityIndicator color="#fff" size="small" />
             <Text style={styles.processingText}>Memproses...</Text>
           </View>
         )}
      </View>

      {/* Bottom card */}
      <View style={styles.bottomCard}>
         <Text style={styles.statusText}>{statusText}</Text>
         
         <TouchableOpacity 
            style={[styles.captureBtn, (!isReady || isProcessing) && styles.disabledBtn]} 
            onPress={handleCapture}
            disabled={!isReady || isProcessing}
         >
            {isProcessing ? (
               <ActivityIndicator color="#fff" />
            ) : (
               <Text style={styles.captureText}>🔐 Validasi Wajah Sekarang</Text>
            )}
         </TouchableOpacity>

         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn} disabled={isProcessing}>
           <Text style={[styles.cancelText, isProcessing && {opacity: 0.4}]}>Batalkan</Text>
         </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#000' },
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)', zIndex: 0 },
  topContainer: { position: 'absolute', top: 55, left: 0, right: 0, alignItems: 'center', zIndex: 10 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.7)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  headerSub: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 4 },
  cameraBox: { position: 'absolute', top: 0, bottom: 220, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  oval: { width: OVAL_SIZE, height: OVAL_SIZE * 1.3, borderRadius: OVAL_SIZE / 2, borderWidth: 4, backgroundColor: 'transparent' },
  processingBadge: { position: 'absolute', bottom: -50, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  processingText: { color: '#fff', fontSize: 13, marginLeft: 8 },
  bottomCard: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: 'rgba(15,23,42,0.97)', padding: 24, borderRadius: 28, alignItems: 'center', borderWidth: 1, borderColor: '#1e293b', elevation: 15, zIndex: 10 },
  statusText: { color: '#e2e8f0', fontSize: 14, fontWeight: '500', marginBottom: 20, textAlign: 'center', lineHeight: 22 },
  captureBtn: { backgroundColor: '#10b981', width: '100%', paddingVertical: 18, borderRadius: 16, alignItems: 'center', elevation: 4 },
  captureText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  disabledBtn: { backgroundColor: '#334155', elevation: 0 },
  cancelBtn: { marginTop: 18, paddingHorizontal: 20, paddingVertical: 8 },
  cancelText: { color: '#f87171', fontSize: 15, fontWeight: 'bold' }
});

import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useFrameProcessor, runAsync } from 'react-native-vision-camera';
import { useFaceDetector, Face } from 'react-native-vision-camera-face-detector';
import { Worklets } from 'react-native-worklets-core';

const { width } = Dimensions.get('window');
const OVAL_SIZE = width * 0.75;

export default function FaceLivenessScreen({ route, navigation }: any) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const cameraRef = useRef<Camera>(null);

  const [step, setStep] = useState<'kiri' | 'kanan' | 'depan' | 'capturing'>('kiri');
  const [facesDetected, setFacesDetected] = useState<Face[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const stepKiriDone = useRef(false);
  const stepKananDone = useRef(false);

  const { detectFaces, stopListeners } = useFaceDetector({
    performanceMode: 'fast',
    classificationMode: 'none',
    landmarkMode: 'none',
    contourMode: 'none',
  });

  useEffect(() => {
    if (!hasPermission) requestPermission();
    return () => {
      stopListeners();
    };
  }, [hasPermission]);

  const handleDetectedFaces = Worklets.createRunOnJS((faces: Face[]) => {
    setFacesDetected(faces);
    
    // Logic Liveness Challenge
    if (faces.length > 0 && typeof faces[0].yawAngle === 'number') {
      const yaw = faces[0].yawAngle;
      
      // Yaw angle > 25 (Noleh ke kiri dari sudut pandang kamera depan)
      if (step === 'kiri' && yaw > 25) {
        stepKiriDone.current = true;
        setStep('kanan');
      }
      
      // Yaw angle < -25 (Noleh ke kanan)
      if (step === 'kanan' && yaw < -25) {
        stepKananDone.current = true;
        setStep('depan');
      }

      // Look straight (yaw near 0) + Liveness complete -> trigger capture
      if (step === 'depan' && Math.abs(yaw) < 10) {
        if (!isProcessing) {
            handleCompleteLiveness();
        }
      }
    }
  });

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    runAsync(frame, () => {
      'worklet';
      const faces = detectFaces(frame);
      handleDetectedFaces(faces);
    });
  }, [handleDetectedFaces]);

  const handleCompleteLiveness = async () => {
    if (isProcessing || !cameraRef.current) return;
    setIsProcessing(true);
    setStep('capturing');
    
    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      // Kembali ke halaman sebelumnya dan passing data foto
      if (route.params?.onLivenessComplete) {
        route.params.onLivenessComplete(photo);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Gagal memotret gambar');
      setStep('depan');
      setIsProcessing(false);
    }
  };

  if (!hasPermission) return <View style={styles.center}><Text style={{ color: 'white' }}>Meminta Izin Kamera...</Text></View>;
  if (!device) return <View style={styles.center}><Text style={{ color: 'white' }}>Kamera Tidak Tersedia</Text></View>;

  const getStatusText = () => {
    switch (step) {
      case 'kiri': return 'Mohon menoleh perlahan ke KIRI';
      case 'kanan': return 'Mohon menoleh perlahan ke KANAN';
      case 'depan': return 'Tatap kamera (DEPAM) hingga otomatis terfoto';
      case 'capturing': return '📸 Mengambil foto...';
      default: return '';
    }
  };

  const getBorderColor = () => {
    if (step === 'capturing') return '#10b981';
    if (facesDetected.length > 0) return '#38bdf8';
    return '#475569';
  };

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
        frameProcessor={frameProcessor}
      />

      <View style={styles.darkOverlay} pointerEvents="none" />

      <View style={styles.topContainer}>
        <Text style={styles.headerTitle}>Verifikasi Liveness</Text>
        <Text style={styles.headerSub}>Ikuti panduan rotasi wajah agar lulus deteksi</Text>
      </View>

      <View style={styles.cameraBox} pointerEvents="none">
         <View style={[styles.oval, { borderColor: getBorderColor() }]} />
      </View>

      <View style={styles.bottomCard}>
         <View style={styles.badge}>
            {step === 'capturing' ? (
                <ActivityIndicator color="#10b981" />
            ) : (
                <Text style={styles.badgeIcon}>{facesDetected.length > 0 ? '👤' : '❓'}</Text>
            )}
            <Text style={styles.statusText}>{getStatusText()}</Text>
         </View>
         
         {/* Step Indicators */}
         <View style={styles.stepContainer}>
            <View style={[styles.stepDot, stepKiriDone.current && styles.stepDotDone]}>
                <Text style={styles.stepDotText}>KIRI</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={[styles.stepDot, stepKananDone.current && styles.stepDotDone]}>
                <Text style={styles.stepDotText}>KANAN</Text>
            </View>
            <View style={styles.stepLine} />
            <View style={[styles.stepDot, step === 'capturing' && styles.stepDotDone]}>
                <Text style={styles.stepDotText}>DEPAN</Text>
            </View>
         </View>

         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
           <Text style={styles.cancelText}>Batalkan</Text>
         </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: '#000' },
  darkOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 0 },
  topContainer: { position: 'absolute', top: 50, left: 0, right: 0, alignItems: 'center', zIndex: 10 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  headerSub: { color: '#cbd5e1', fontSize: 13, marginTop: 4 },
  cameraBox: { position: 'absolute', top: 0, bottom: 200, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  oval: { width: OVAL_SIZE, height: OVAL_SIZE * 1.3, borderRadius: OVAL_SIZE / 2, borderWidth: 4, backgroundColor: 'transparent' },
  bottomCard: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: 'rgba(15,23,42,0.95)', padding: 24, borderRadius: 28, alignItems: 'center', elevation: 10, zIndex: 10 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e293b', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, width: '100%', justifyContent: 'center', marginBottom: 20 },
  badgeIcon: { fontSize: 20, marginRight: 8 },
  statusText: { color: '#f8fafc', fontSize: 15, fontWeight: '600' },
  stepContainer: { flexDirection: 'row', alignItems: 'center', width: '90%', justifyContent: 'space-between', marginBottom: 20 },
  stepDot: { backgroundColor: '#334155', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
  stepDotDone: { backgroundColor: '#10b981' },
  stepDotText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#334155', marginHorizontal: 4 },
  cancelBtn: { padding: 10 },
  cancelText: { color: '#ef4444', fontWeight: 'bold', fontSize: 15 }
});

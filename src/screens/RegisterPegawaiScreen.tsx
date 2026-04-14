import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, Image, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { apiRegisterPegawai } from '../services/api';

export default function RegisterPegawaiScreen({ navigation }: any) {
  const [nama, setNama] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [nip, setNip] = useState('');
  const [foto, setFoto] = useState<any>(null); // Asset or PhotoFile
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleOpenLiveness = () => {
    navigation.navigate('FaceLiveness', {
      onLivenessComplete: (photo: any) => {
        // photo is from Vision Camera: { path: '...', width: ..., height: ... }
        setFoto({
            uri: 'file://' + photo.path,
            type: 'image/jpeg',
            fileName: `wajah_${Date.now()}.jpg`,
            path: photo.path,
        });
        setFieldErrors(prev => ({ ...prev, foto: '' }));
      }
    });
  };

  const handleSubmit = async () => {
    const errs: Record<string, string> = {};
    if (!nama.trim()) errs.nama = 'Nama tidak boleh kosong';
    if (!foto) errs.foto = 'Foto wajah wajib diambil';
    
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});
    setIsLoading(true);

    let base64Data = foto.base64;
    
    // If from vision camera, base64 is undefined, we must read it
    if (!base64Data && foto.path) {
      const RNFS = require('react-native-fs');
      base64Data = await RNFS.readFile(foto.path, 'base64');
    }

    const payload: any = {
      nama: nama.trim(),
      jabatan: jabatan.trim() || null,
      foto_base64: base64Data,
      foto_mime: foto!.type || 'image/jpeg',
      foto_name: foto!.fileName || `wajah_${Date.now()}.jpg`,
    };
    
    // Hanya kirim NIP jika diisi (hindari unique violation saat kosong)
    if (nip.trim()) payload.nip = nip.trim();

    console.log('Sending payload keys:', Object.keys(payload));

    const res = await apiRegisterPegawai(payload);

    if (res.success) {
      Alert.alert('✅ Sukses', 'Pegawai berhasil didaftarkan!');
      setNama('');
      setJabatan('');
      setNip('');
      setFoto(null);
      setFieldErrors({});
    } else {
      // Tampilkan error dari server per field
      if (res.errors) {
        const serverErrors: Record<string, string> = {};
        Object.keys(res.errors).forEach(key => {
          serverErrors[key] = res.errors[key][0];
        });
        setFieldErrors(serverErrors);
        console.error('Validation errors:', serverErrors);
      }
      Alert.alert('Gagal', res.message || 'Terjadi kesalahan saat menyimpan data.');
    }

    setIsLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
            <Text style={styles.title}>Registrasi Pegawai</Text>
            <Text style={styles.subtitle}>Lengkapi form di bawah & lakukan verifikasi liveness untuk mendaftarkan akun baru.</Text>
        </View>

        <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama Lengkap <Text style={styles.asterisk}>*</Text></Text>
              <TextInput 
                style={[styles.input, fieldErrors.nama ? styles.inputError : null]}
                placeholder="Ex: John Doe"
                placeholderTextColor="#94a3b8"
                value={nama}
                onChangeText={t => { setNama(t); setFieldErrors(p => ({...p, nama: ''})); }}
              />
              {fieldErrors.nama ? <Text style={styles.errText}>{fieldErrors.nama}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nomor Induk Pegawai (NIP)</Text>
              <TextInput 
                style={[styles.input, fieldErrors.nip ? styles.inputError : null]}
                placeholder="Kosongkan jika tidak ada"
                placeholderTextColor="#94a3b8"
                value={nip}
                keyboardType="numeric"
                onChangeText={t => { setNip(t); setFieldErrors(p => ({...p, nip: ''})); }}
              />
              {fieldErrors.nip ? <Text style={styles.errText}>{fieldErrors.nip}</Text> : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Jabatan</Text>
              <TextInput 
                style={styles.input}
                placeholder="Ex: Staff IT"
                placeholderTextColor="#94a3b8"
                value={jabatan}
                onChangeText={setJabatan}
              />
            </View>
        </View>

        <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Verifikasi Wajah <Text style={styles.asterisk}>*</Text></Text>
              <Text style={styles.cameraNote}>Ikuti instruksi kamera untuk memastikan Anda bukan robot.</Text>
              {foto ? (
                <View style={styles.imageContainer}>
                   <Image source={{ uri: foto.uri }} style={styles.previewImage} />
                   <TouchableOpacity style={styles.retakeBtn} onPress={handleOpenLiveness} activeOpacity={0.7}>
                      <Text style={styles.retakeText}>Ulangi Verifikasi Liveness</Text>
                   </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.cameraBtn} onPress={handleOpenLiveness} activeOpacity={0.8}>
                   <View style={styles.cameraIconBox}>
                       <Text style={styles.cameraIcon}>📷</Text>
                   </View>
                   <Text style={styles.cameraBtnText}>Mulai Liveness Challenge</Text>
                   <Text style={styles.cameraSubtext}>Wajah harus terlihat jelas</Text>
                </TouchableOpacity>
              )}
            </View>
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]} 
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Daftarkan Pegawai</Text>
          )}
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, paddingBottom: 60, paddingTop: 40 },
  header: { marginBottom: 24 },
  title: { fontSize: 26, fontWeight: '800', color: '#0f172a', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#64748b', lineHeight: 22 },
  
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 20, marginBottom: 20, elevation: 6, shadowColor: '#94a3b8', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 6 }, shadowRadius: 15 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
  asterisk: { color: '#ef4444' },
  cameraNote: { fontSize: 12, color: '#94a3b8', marginBottom: 16, marginTop: -4 },
  input: { 
    backgroundColor: '#f1f5f9', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    borderRadius: 16, 
    padding: 16, 
    color: '#0f172a', 
    fontSize: 15,
    fontWeight: '500'
  },
  inputError: { borderColor: '#f87171', backgroundColor: '#fef2f2' },
  errText: { color: '#ef4444', fontSize: 12, marginTop: 6, marginLeft: 4, fontWeight: '600' },

  cameraBtn: {
    backgroundColor: '#eff6ff',
    borderWidth: 1.5,
    borderColor: '#bfdbfe',
    borderStyle: 'dashed',
    borderRadius: 20,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center'
  },
  cameraIconBox: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#dbeafe', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  cameraIcon: { fontSize: 30 },
  cameraBtnText: { color: '#2563eb', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  cameraSubtext: { color: '#60a5fa', fontSize: 12 },
  
  imageContainer: { alignItems: 'center' },
  previewImage: { width: '100%', height: 320, borderRadius: 20, borderWidth: 4, borderColor: '#eff6ff' },
  retakeBtn: { marginTop: 16, paddingVertical: 10, paddingHorizontal: 20, backgroundColor: '#fef2f2', borderRadius: 12 },
  retakeText: { color: '#ef4444', fontSize: 13, fontWeight: 'bold' },
  
  submitBtn: { 
    backgroundColor: '#3b82f6', 
    paddingVertical: 18, 
    borderRadius: 20, 
    alignItems: 'center', 
    marginTop: 10,
    elevation: 8,
    shadowColor: '#3b82f6',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }
  },
  submitBtnDisabled: { backgroundColor: '#94a3b8', elevation: 0, shadowOpacity: 0 },
  submitBtnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 }
});

import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchPegawais } from '../services/api';

const { width } = Dimensions.get('window');
const LOGO_IMG = require('../../assets/images/08Oct Anis  Pro Upload.png');

export default function HomeScreen({ navigation }: any) {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [totalPegawai, setTotalPegawai] = useState(0);

  // Update Jam secara live
  useFocusEffect(
    useCallback(() => {
      const timer = setInterval(() => setCurrentTime(new Date()), 1000);
      return () => clearInterval(timer);
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    const res = await fetchPegawais();
    if (res.success && res.data) {
      setTotalPegawai(res.data.length);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Decorative Blobs */}
      <View style={[styles.blob, styles.blob1]} pointerEvents="none" />
      <View style={[styles.blob, styles.blob2]} pointerEvents="none" />

      {/* Top Banner Area */}
      <View style={styles.topHeader}>
        <View style={styles.logoRow}>
            <Image source={LOGO_IMG} style={styles.logoMini} resizeMode="contain" />
            <Text style={styles.brandText}>Portal Absensi</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <Text style={styles.greetingText}>
             {currentTime.getHours() < 11 ? 'Selamat Pagi 🌅' : currentTime.getHours() < 15 ? 'Selamat Siang ☀️' : currentTime.getHours() < 18 ? 'Selamat Sore 🌇' : 'Selamat Malam 🌙'}
          </Text>
          <Text style={styles.clockBig}>{currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</Text>
          <Text style={styles.dateText}>{currentTime.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Text>
        </View>

        {/* Dashboard Stats */}
        <Text style={styles.sectionTitle}>Ringkasan Sistem</Text>
        <View style={styles.statsRow}>
           <View style={styles.statBox}>
               <Text style={styles.statNumber}>{totalPegawai}</Text>
               <Text style={styles.statLabel}>Total Pegawai</Text>
           </View>
           <View style={[styles.statBox, { backgroundColor: '#eff6ff', borderColor: '#dbeafe' }]}>
               <Text style={[styles.statNumber, { color: '#3b82f6' }]}>Aktif</Text>
               <Text style={styles.statLabel}>Status Sistem</Text>
           </View>
        </View>

        {/* Quick Navigations */}
        <Text style={styles.sectionTitle}>Akses Cepat</Text>
        <TouchableOpacity style={[styles.actionBtnModern, styles.btnShadow]} activeOpacity={0.8} onPress={() => navigation.navigate('Pegawai')}>
          <View style={[styles.iconBox, { backgroundColor: '#e0f2fe' }]}>
             <Text style={styles.btnIcon}>👥</Text>
          </View>
          <View style={styles.btnTextWrap}>
            <Text style={styles.btnTitleDark}>Data Pegawai & Absensi</Text>
            <Text style={styles.btnSubtitleDark}>Pilih pegawai untuk melakukan presensi</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtnModern, styles.btnShadow]} activeOpacity={0.8} onPress={() => navigation.navigate('Registrasi')}>
          <View style={[styles.iconBox, { backgroundColor: '#fce7f3' }]}>
             <Text style={styles.btnIcon}>📝</Text>
          </View>
          <View style={styles.btnTextWrap}>
            <Text style={styles.btnTitleDark}>Registrasi Pegawai</Text>
            <Text style={styles.btnSubtitleDark}>Daftarkan wajah pegawai baru</Text>
          </View>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingHorizontal: 24, paddingTop: 20 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingTop: 10 },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoMini: { width: 40, height: 40, borderRadius: 8, marginRight: 10 },
  brandText: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  
  scrollContent: { paddingBottom: 40 },
  
  welcomeCard: { backgroundColor: '#ffffff', borderRadius: 28, padding: 30, alignItems: 'center', marginBottom: 28, elevation: 12, shadowColor: '#3b82f6', shadowOpacity: 0.15, shadowOffset: { width: 0, height: 12 }, shadowRadius: 24 },
  greetingText: { color: '#64748b', fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '700', marginBottom: 12 },
  clockBig: { color: '#0f172a', fontSize: 60, fontWeight: '900', marginBottom: 4, letterSpacing: -2 },
  dateText: { color: '#3b82f6', fontSize: 15, fontWeight: '600' },

  sectionTitle: { color: '#1e293b', fontSize: 19, fontWeight: '800', marginBottom: 16, marginLeft: 4, marginTop: 10 },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { backgroundColor: '#ffffff', flex: 1, borderRadius: 24, padding: 20, marginRight: 10, elevation: 6, shadowColor: '#64748b', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 6 }, shadowRadius: 15, borderWidth: 1, borderColor: '#f1f5f9' },
  statNumber: { fontSize: 28, fontWeight: '900', color: '#1e293b', marginBottom: 6 },
  statLabel: { fontSize: 13, color: '#64748b', fontWeight: '600' },

  actionBtnModern: { backgroundColor: '#ffffff', borderRadius: 28, flexDirection: 'row', alignItems: 'center', padding: 22, marginBottom: 16 },
  btnShadow: { elevation: 6, shadowColor: '#64748b', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 8 }, shadowRadius: 18 },
  iconBox: { width: 64, height: 64, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 18 },
  btnIcon: { fontSize: 30 },
  btnTextWrap: { flex: 1 },
  btnTitleDark: { color: '#0f172a', fontSize: 18, fontWeight: '800', marginBottom: 4 },
  btnSubtitleDark: { color: '#64748b', fontSize: 13, lineHeight: 18 },
  
  blob: { position: 'absolute', borderRadius: 999 },
  blob1: { width: 300, height: 300, backgroundColor: '#e0f2fe', top: -100, right: -100, opacity: 0.5 },
  blob2: { width: 200, height: 200, backgroundColor: '#fce7f3', top: 250, left: -100, opacity: 0.5 },
});

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, SafeAreaView, RefreshControl, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { fetchPegawais, apiCekStatus } from '../services/api';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function DataPegawaiScreen() {
  const navigation = useNavigation<any>();
  const [pegawaiList, setPegawaiList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [absensiId, setAbsensiId] = useState<number | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const loadData = async () => {
    const res = await fetchPegawais();
    if (res.success && res.data) {
      setPegawaiList(res.data);
    }
    setIsLoading(false);
    setIsRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  const toggleExpand = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    setStatusLoading(true);
    setAbsensiId(null);
    try {
      const resStats = await apiCekStatus(id);
      if (resStats.success && resStats.data) {
         setAbsensiId(resStats.data.id);
      }
    } catch(e) {
      // ignore
    }
    setStatusLoading(false);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedId === item.id;
    return (
      <View style={[styles.card, isExpanded && styles.cardActive]}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => toggleExpand(item.id)}>
          <View style={styles.cardHeader}>
             <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.nama.charAt(0).toUpperCase()}</Text>
             </View>
             <View style={styles.info}>
                <Text style={styles.name}>{item.nama}</Text>
                <Text style={styles.position}>{item.jabatan || 'Pegawai'}</Text>
             </View>
             <View style={styles.nipBadge}>
                <Text style={styles.nipText}>NIP: {item.nip || '-'}</Text>
             </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.cardFooter}>
             <View style={styles.footerItem}>
                 <Ionicons name="finger-print-outline" size={16} color="#64748b" />
                 <Text style={styles.footerText}>Siap untuk presensi</Text>
             </View>
             <View style={styles.detailBtn}>
                 <Text style={styles.detailBtnText}>{isExpanded ? 'Tutup' : 'Buka Panel'}</Text>
                 <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color="#3b82f6" />
             </View>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.expandedContent}>
            {statusLoading ? (
               <ActivityIndicator size="small" color="#3b82f6" style={{ marginVertical: 20 }} />
            ) : (
               <View style={styles.actionRow}>
                  <TouchableOpacity 
                    style={[styles.actBtn, styles.actBtnMasuk]}
                    onPress={() => navigation.navigate('Camera', { type: 'masuk', pegawai_id: item.id })}
                  >
                     <Text style={styles.actIcon}>🌅</Text>
                     <Text style={styles.actText}>Absen Masuk</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.actBtn, styles.actBtnKeluar, !absensiId && styles.actBtnDisabled]}
                    onPress={() => {
                      if (absensiId) {
                        navigation.navigate('Camera', { type: 'keluar', absensi_id: absensiId });
                      } else {
                        Alert.alert('Info', 'Belum Absen Masuk hari ini!');
                      }
                    }}
                    activeOpacity={absensiId ? 0.7 : 1}
                  >
                     <Text style={styles.actIcon}>🌇</Text>
                     <Text style={styles.actText}>Absen Keluar</Text>
                  </TouchableOpacity>
               </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Data Pegawai</Text>
        <Text style={styles.headerSubtitle}>Pilih nama Anda untuk melakukan presensi</Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : (
        <FlatList
          data={pegawaiList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#3b82f6']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
               <Ionicons name="folder-open-outline" size={48} color="#cbd5e1" />
               <Text style={styles.emptyText}>Belum ada data pegawai.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingHorizontal: 24, paddingVertical: 20, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#0f172a' },
  headerSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  listContent: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#ffffff', borderRadius: 20, marginBottom: 16, padding: 16, elevation: 4, shadowColor: '#94a3b8', shadowOpacity: 0.1, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10 },
  cardActive: { borderWidth: 1, borderColor: '#bfdbfe', backgroundColor: '#fafafa' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginRight: 16, borderWidth: 1, borderColor: '#bfdbfe' },
  avatarText: { fontSize: 22, fontWeight: 'bold', color: '#3b82f6' },
  info: { flex: 1 },
  name: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 2 },
  position: { fontSize: 13, color: '#64748b' },
  nipBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  nipText: { fontSize: 11, fontWeight: 'bold', color: '#475569' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerItem: { flexDirection: 'row', alignItems: 'center' },
  footerText: { fontSize: 13, color: '#64748b', marginLeft: 6, fontWeight: '500' },
  detailBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#eff6ff', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  detailBtnText: { color: '#3b82f6', fontSize: 12, fontWeight: 'bold', marginRight: 4 },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { color: '#94a3b8', marginTop: 16, fontSize: 15 },

  // Expanded
  expandedContent: { marginTop: 16, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 16 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between' },
  actBtn: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  actBtnMasuk: { backgroundColor: '#10b981', marginRight: 8, elevation: 2 },
  actBtnKeluar: { backgroundColor: '#3b82f6', marginLeft: 8, elevation: 2 },
  actBtnDisabled: { backgroundColor: '#cbd5e1', elevation: 0 },
  actIcon: { fontSize: 20, marginRight: 8 },
  actText: { color: '#ffffff', fontSize: 14, fontWeight: 'bold' }
});

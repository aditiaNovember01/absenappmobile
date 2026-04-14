import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function SuccessScreen({ route, navigation }: any) {
  const { title, message } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <Text style={styles.icon}>✅</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{message}</Text>
      
      <TouchableOpacity 
        style={styles.btn} 
        onPress={() => navigation.navigate('Main')}
      >
        <Text style={styles.btnText}>Kembali ke Beranda</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', padding: 24 },
  circle: { width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(16, 185, 129, 0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 24, borderWidth: 4, borderColor: '#10b981' },
  icon: { fontSize: 50 },
  title: { color: '#f8fafc', fontSize: 26, fontWeight: '800', marginBottom: 12, textAlign: 'center' },
  subtitle: { color: '#94a3b8', fontSize: 16, textAlign: 'center', marginBottom: 40, lineHeight: 24 },
  btn: { backgroundColor: '#38bdf8', paddingVertical: 18, paddingHorizontal: 40, borderRadius: 100, elevation: 5 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

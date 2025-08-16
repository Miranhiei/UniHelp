// app/camera.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

export default function CameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');

  useEffect(() => {
    if (!permission) requestPermission();
  }, [permission]);

  if (!permission) {
    return <View style={styles.center}><Text style={styles.info}>Solicitando permissão…</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.info}>Permissão negada. Precisamos da câmera.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.primaryBtnText}>Permitir Câmera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView style={styles.preview} facing={facing} autofocus="on" />
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#3B82F6" />
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={() => setFacing(p => p === 'back' ? 'front' : 'back')}>
          <Ionicons name="camera-reverse-outline" size={22} color="#e2e8f0" />
          <Text style={styles.controlText}>Inverter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  preview: { flex: 1 },
  topBar: { position: 'absolute', top: 16, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F172Aaa', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  backText: { color: '#3B82F6', marginLeft: 6, fontSize: 14, fontWeight: '600' },
  controls: { position: 'absolute', bottom: 24, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  controlBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293Bcc', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  controlText: { color: '#e2e8f0', marginLeft: 6, fontSize: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F172A' },
  info: { color: '#e2e8f0' },
  primaryBtn: { backgroundColor: '#3B82F6', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, marginTop: 12 },
  primaryBtnText: { color: '#fff', fontWeight: '700' },
});

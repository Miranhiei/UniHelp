import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Snackbar from '../../../components/Snackbar';
import { getItemHistory, refreshOne } from '../../../services/mockApi';

export default function MvpDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<{ id: string; evento: string; ts: string }[]>([]);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; msg: string; type?: 'success'|'error'|'info' }>({ visible: false, msg: '' });

  const load = async () => {
    try {
      setLoading(true);
      const h = await getItemHistory(id!);
      setHistory(h);
    } catch (e: any) {
      setToast({ visible: true, msg: e?.message ?? 'Erro ao carregar', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const onUpdate = async () => {
    try {
      setUpdating(true);
      await refreshOne(id!);
      await load();
      setToast({ visible: true, msg: 'Item sincronizado', type: 'success' });
    } catch (e: any) {
      setToast({ visible: true, msg: e?.message ?? 'Erro ao sincronizar', type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color="#cbd5e1" />
          <Text style={{ color: '#cbd5e1' }}>Voltar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.updateBtn, updating && { opacity: 0.7 }]} onPress={onUpdate} disabled={updating}>
          {updating ? <ActivityIndicator color="#fff" /> : (<><Ionicons name="refresh" color="#fff" size={16} /><Text style={styles.updateTxt}>Atualizar</Text></>)}
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Histórico — Item #{id}</Text>

      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color="#60a5fa" />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(_, idx) => String(idx)}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.dot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.event}>{item.evento}</Text>
                <Text style={styles.time}>{new Date(item.ts).toLocaleString()}</Text>
              </View>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}

      <Snackbar
        visible={toast.visible}
        message={toast.msg}
        type={toast.type}
        onHide={() => setToast({ visible: false, msg: '' })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0b0f', padding: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 6 },
  updateBtn: { backgroundColor: '#4b64c4', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  updateTxt: { color: '#fff', fontWeight: '700' },
  title: { color: '#e5e7eb', fontWeight: '800', fontSize: 16, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12, padding: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#60a5fa', marginTop: 6 },
  event: { color: '#e5e7eb', fontWeight: '700' },
  time: { color: '#94a3b8', marginTop: 2, fontSize: 12 },
});

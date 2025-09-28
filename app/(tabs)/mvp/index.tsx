import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Snackbar from '../../../components/Snackbar';
import { getItems, refreshAll, type Item } from '../../../services/mockApi';

export default function MvpListScreen() {
  const router = useRouter();
  const [data, setData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; msg: string; type?: 'success'|'error'|'info' }>({ visible: false, msg: '' });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const items = await getItems();
      setData(items);
    } catch (e: any) {
      setToast({ visible: true, msg: e?.message ?? 'Erro ao carregar', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onPull = async () => {
    try {
      setRefreshing(true);
      const items = await getItems();
      setData(items);
      setToast({ visible: true, msg: 'Lista atualizada!', type: 'success' });
    } catch (e: any) {
      setToast({ visible: true, msg: e?.message ?? 'Falha ao atualizar', type: 'error' });
    } finally {
      setRefreshing(false);
    }
  };

  const onUpdateAll = async () => {
    try {
      setUpdating(true);
      const items = await refreshAll();
      setData(items);
      setToast({ visible: true, msg: 'Sincronizado com a API', type: 'success' });
    } catch (e: any) {
      setToast({ visible: true, msg: e?.message ?? 'Erro na API', type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  const renderItem = ({ item }: { item: Item }) => {
    const badgeColor =
      item.severidade === 'HIGH' ? '#ef4444' :
      item.severidade === 'MEDIUM' ? '#f59e0b' : '#22c55e';
    return (
      <TouchableOpacity style={styles.card} onPress={() => router.push({ pathname: '/(tabs)/mvp/[id]', params: { id: item.id } })}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.nome}</Text>
          <Text style={styles.meta}>Atualizado: {new Date(item.atualizadoEm).toLocaleString()}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeTxt}>{item.status}</Text>
        </View>
        <Ionicons name="chevron-forward" color="#64748b" size={20} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Linhas / Equipamentos</Text>
        <TouchableOpacity style={[styles.updateBtn, updating && { opacity: 0.7 }]} onPress={onUpdateAll} disabled={updating}>
          {updating ? <ActivityIndicator color="#fff" /> : (<><Ionicons name="refresh" color="#fff" size={16} /><Text style={styles.updateTxt}>Atualizar</Text></>)}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color="#60a5fa" /></View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(x) => x.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onPull} tintColor="#60a5fa" />}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  headerTitle: { color: '#e5e7eb', fontWeight: '800', fontSize: 16 },
  updateBtn: { backgroundColor: '#4b64c4', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  updateTxt: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { color: '#e5e7eb', fontWeight: '700' },
  meta: { color: '#94a3b8', marginTop: 2, fontSize: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999, marginRight: 6 },
  badgeTxt: { color: '#0b0b0f', fontWeight: '800', fontSize: 12 },
});

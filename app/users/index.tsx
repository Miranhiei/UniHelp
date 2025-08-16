import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, StyleSheet, Text, View } from 'react-native';

const HOST_ANDROID = 'http://10.0.2.2:8080';
const HOST_IOS     = 'http://localhost:8080';
// Em aparelho físico: use http://SEU_IP_LOCAL:8080
const DEV_BASE = Platform.OS === 'android' ? HOST_ANDROID : HOST_IOS;
const BASE_URL = __DEV__ ? DEV_BASE : 'https://sua-api-em-producao.com';

export default function UsersListScreen() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  async function fetchUsers() {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/usuarios`);
      // data pode ser array direto OU objeto paginado (ajuste conforme seu backend)
      setUsers(Array.isArray(data) ? data : data?.content ?? []);
    } catch (e) {
      console.log('Erro ao buscar usuários:', e?.response?.data || e?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchUsers(); }, []);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator color="#60a5fa" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Usuários cadastrados (H2)</Text>
      <FlatList
        data={users}
        keyExtractor={(item, idx) => String(item.id ?? idx)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchUsers(); }} />}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.nomeCompleto ?? item.nome ?? item.name ?? '—'}</Text>
            <Text style={styles.meta}>👤 {item.username ?? '—'}</Text>
            <Text style={styles.meta}>✉️ {item.email ?? '—'}</Text>
            <Text style={styles.role}>Perfil: {item.perfil ?? '—'}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#94a3b8', textAlign: 'center' }}>Nenhum usuário encontrado.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  center: { flex:1, alignItems:'center', justifyContent:'center', backgroundColor:'#0F172A' },
  title: { color: '#E5E7EB', fontSize: 18, fontWeight: '800', marginBottom: 12 },
  card: { backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 10, padding: 12 },
  name: { color: '#e5e7eb', fontWeight: '700', fontSize: 15 },
  meta: { color: '#94a3b8', marginTop: 2 },
  role: { color: '#cbd5e1', marginTop: 6, fontStyle: 'italic' },
});

// app/profile.tsx
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { changePassword, fetchMe } from '../services/users';

type User = {
  id?: string;
  nomeCompleto?: string;
  nome?: string;
  username?: string;
  email?: string;
  perfil?: string;
};

export default function ProfileScreen() {
  const router = useRouter();
  const [me, setMe] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Editáveis (nome/email básicos – se quiser persistir crie/ajuste endpoint PATCH /api/usuarios/{id})
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');

  // Modal troca de senha
  const [showPwd, setShowPwd] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchMe();
        setMe(data);
        setNome(data?.nomeCompleto || data?.nome || data?.username || '');
        setEmail(data?.email || '');
      } catch (e) {
        console.log('Erro ao carregar perfil', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function onSavePassword() {
    if (!oldPwd || !newPwd || !confirmPwd) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }
    if (newPwd !== confirmPwd) {
      Alert.alert('Atenção', 'A nova senha e a confirmação não coincidem.');
      return;
    }
    try {
      setSavingPwd(true);
      await changePassword(me?.id, { oldPassword: oldPwd, newPassword: newPwd });
      Alert.alert('Sucesso', 'Senha alterada com sucesso!');
      setShowPwd(false);
      setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (e: any) {
      const msg = axios.isAxiosError(e)
        ? (typeof e.response?.data === 'string' ? e.response?.data : (e.response?.data as any)?.message || e.message)
        : e?.message || 'Erro ao alterar senha.';
      Alert.alert('Erro', msg);
    } finally {
      setSavingPwd(false);
    }
  }

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color="#60a5fa" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header com botão para lista de usuários */}
      <View style={styles.header}>
        <Text style={styles.title}>Perfil</Text>
        <TouchableOpacity style={styles.usersBtn} onPress={() => router.push('/users')}>
          <Ionicons name="people-outline" size={18} color="#60a5fa" />
          <Text style={styles.usersBtnText}>Usuários</Text>
        </TouchableOpacity>
      </View>

      {/* Avatar e infos básicas */}
      <View style={styles.topCard}>
        <Image
          source={{ uri: 'https://i.pravatar.cc/150?img=12' }}
          style={styles.avatar}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{me?.nomeCompleto || me?.nome || me?.username || '—'}</Text>
          <Text style={styles.meta}>👤 {me?.username ?? '—'}</Text>
          <Text style={styles.meta}>✉️ {me?.email ?? '—'}</Text>
          <Text style={styles.meta}>🔐 Perfil: {me?.perfil ?? '—'}</Text>
        </View>
      </View>

      {/* Campos editáveis (nome/email) – opcional persistir depois */}
      <View style={styles.card}>
        <Text style={styles.section}>Informações</Text>
        <TextInput
          style={styles.input}
          placeholder="Nome"
          placeholderTextColor="#8b93a7"
          value={nome}
          onChangeText={setNome}
        />
        <TextInput
          style={styles.input}
          placeholder="E-mail"
          placeholderTextColor="#8b93a7"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        {/* Botão de persistência futura (PATCH /api/usuarios/{id}) – opcional:
        <TouchableOpacity style={[styles.button, { backgroundColor: '#2f8f4e' }]} onPress={onSaveProfile}>
          <Text style={styles.buttonText}>Salvar alterações</Text>
        </TouchableOpacity>
        */}
      </View>

      {/* Segurança */}
      <View style={styles.card}>
        <Text style={styles.section}>Segurança</Text>
        <TouchableOpacity style={styles.button} onPress={() => setShowPwd(true)}>
          <Ionicons name="key-outline" size={18} color="#fff" />
          <Text style={styles.buttonText}>Alterar senha</Text>
        </TouchableOpacity>
      </View>

      {/* Modal: trocar senha */}
      <Modal visible={showPwd} transparent animationType="fade" onRequestClose={() => setShowPwd(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Alterar senha</Text>

            <TextInput
              style={styles.input}
              placeholder="Senha atual"
              placeholderTextColor="#8b93a7"
              secureTextEntry
              value={oldPwd}
              onChangeText={setOldPwd}
            />
            <TextInput
              style={styles.input}
              placeholder="Nova senha"
              placeholderTextColor="#8b93a7"
              secureTextEntry
              value={newPwd}
              onChangeText={setNewPwd}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirmar nova senha"
              placeholderTextColor="#8b93a7"
              secureTextEntry
              value={confirmPwd}
              onChangeText={setConfirmPwd}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[styles.button, { flex: 1, backgroundColor: '#2f8f4e' }]} onPress={onSavePassword} disabled={savingPwd}>
                {savingPwd ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Salvar</Text>}
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { flex: 1, backgroundColor: '#444' }]} onPress={() => setShowPwd(false)} disabled={savingPwd}>
                <Text style={styles.buttonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#0B0B0F' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { color: '#E5E7EB', fontSize: 20, fontWeight: '800' },
  usersBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0e1a2b', borderWidth: 1, borderColor: '#1f2937', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  usersBtnText: { color: '#60a5fa', fontWeight: '700' },

  topCard: { flexDirection: 'row', gap: 12, backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12, padding: 12, marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#334155' },
  name: { color: '#e5e7eb', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  meta: { color: '#a1a1aa' },

  card: { backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 12, padding: 12, marginBottom: 12 },
  section: { color: '#94a3b8', fontWeight: '700', marginBottom: 8 },
  input: { height: 46, backgroundColor: '#0f1524', borderColor: '#1f2937', borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, color: '#fff', marginBottom: 10 },

  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 46, backgroundColor: '#4b64c4', borderRadius: 10, marginTop: 6 },
  buttonText: { color: '#fff', fontWeight: '700' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  modalCard: { width: '100%', maxWidth: 420, backgroundColor: '#0f1117', borderRadius: 12, padding: 16, borderColor: '#2a2a38', borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 10 },
});

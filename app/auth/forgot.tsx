import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  function onSubmit() {
    if (!email) return Alert.alert('Atenção', 'Informe seu e-mail.');
    // 👉 Se existir endpoint (ex.: POST /auth/forgot) me diga que eu integro.
    Alert.alert('Pronto', 'Se houver uma conta com esse e-mail, enviaremos instruções de redefinição.');
    router.back();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Esqueci a senha</Text>
      <TextInput style={styles.input} placeholder="Seu e-mail" placeholderTextColor="#94a3b8" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TouchableOpacity style={styles.btn} onPress={onSubmit}>
        <Text style={styles.btnText}>Enviar instruções</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
        <Text style={{ color: '#60a5fa', textAlign: 'center' }}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 20, justifyContent: 'center' },
  title: { color: '#E5E7EB', fontSize: 22, fontWeight: '800', marginBottom: 16, textAlign: 'center' },
  input: { backgroundColor: '#0b1220', borderWidth: 1, borderColor: '#1f2937', borderRadius: 10, color: '#fff', paddingHorizontal: 12, height: 48, marginBottom: 12 },
  btn: { backgroundColor: '#2563eb', height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '700' },
});

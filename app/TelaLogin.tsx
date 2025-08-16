// app/TelaLogin.tsx
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const HOST_ANDROID = 'http://10.0.2.2:8080';
const HOST_IOS = 'http://localhost:8080';
const DEV_BASE = Platform.OS === 'android' ? HOST_ANDROID : HOST_IOS;
const BASE_URL = __DEV__ ? DEV_BASE : 'https://sua-api-em-producao.com';

// Helper seguro para mensagens de erro 
function getHttpErrorMessage(err: unknown) {
  if (axios.isAxiosError(err)) {
    const apiStr =
      (typeof err.response?.data === 'string' && err.response?.data) ||
      (typeof (err.response?.data as any)?.message === 'string' &&
        (err.response?.data as any).message);
    return apiStr || err.message || 'Erro de rede.';
  }
  return err instanceof Error ? err.message : 'Erro inesperado.';
}

export default function TelaLogin() {
  const router = useRouter();

  // Login
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  // Cadastro Operador
  const [showCadastro, setShowCadastro] = useState(false);
  const [opNome, setOpNome] = useState('');
  const [opUser, setOpUser] = useState('');
  const [opEmail, setOpEmail] = useState('');
  const [opSenha, setOpSenha] = useState('');
  const [saving, setSaving] = useState(false);
  const [cadastroErro, setCadastroErro] = useState('');

  // Esqueci a senha
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotErro, setForgotErro] = useState('');

  async function handleLogin() {
    setErro('');
    if (!usuario || !senha) {
      setErro('Informe usuário e senha.');
      return;
    }
    try {
      setLoading(true);
      const { data } = await axios.post(`${BASE_URL}/api/auth/login`, {
        username: usuario,
        senha,
      });

      // Ajuste conforme o retorno real 
      if (data?.message === 'ok' || data?.token) {
        ;
        router.replace('/(tabs)/welcome'); 
      } else {
        setErro('Usuário ou senha incorretos.');
      }
    } catch (err) {
      setErro(getHttpErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleCadastroOperador() {
    setCadastroErro('');
    if (!opNome || !opUser || !opSenha) {
      setCadastroErro('Preencha nome, usuário e senha.');
      return;
    }
    try {
      setSaving(true);
      await axios.post(`${BASE_URL}/api/usuarios`, {
        nomeCompleto: opNome,
        username: opUser,
        email: opEmail || undefined,
        senha: opSenha,
        perfil: 'OPERADOR',
      });
      setShowCadastro(false);
      setOpNome('');
      setOpUser('');
      setOpEmail('');
      setOpSenha('');
      Alert.alert('Sucesso', 'Operador cadastrado!');
    } catch (err) {
      setCadastroErro(getHttpErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleForgotPassword() {
    setForgotErro('');
    if (!forgotEmail) {
      setForgotErro('Informe seu e-mail (ou usuário).');
      return;
    }
    try {
      setForgotLoading(true);

      const { data } = await axios.post(`${BASE_URL}/api/auth/forgot`, {
        email: forgotEmail,
      });
      Alert.alert(
        'Pronto',
        data?.message ||
          'Se houver conta com este e-mail, enviaremos instruções de redefinição.'
      );
      setShowForgot(false);
      setForgotEmail('');
    } catch (err) {
      setForgotErro(getHttpErrorMessage(err));
      
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Image
          source={require('../assets/images/Unilever.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>UniHelp</Text>

        <View style={styles.form}>
          <TextInput
            placeholder="Usuário"
            placeholderTextColor="#aaa"
            style={styles.input}
            autoCapitalize="none"
            value={usuario}
            onChangeText={setUsuario}
          />
          <TextInput
            placeholder="Senha"
            placeholderTextColor="#aaa"
            secureTextEntry
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
          />

          {erro !== '' && <Text style={styles.error}>{erro}</Text>}

          <TouchableOpacity
            style={[styles.button, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.buttonText}>Entrar</Text>
            )}
          </TouchableOpacity>

          <View style={{ marginTop: 12, gap: 8 }}>
            <TouchableOpacity
              onPress={() => setShowCadastro(true)}
              style={styles.linkCenter}
            >
              <Text style={styles.linkText}>Cadastrar novo operador</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowForgot(true)}
              style={styles.linkCenter}
            >
              <Text style={styles.linkText}>Esqueci a senha</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/users')}
              style={styles.linkCenter}
            >
              <Text style={styles.linkText}>Ver usuários (H2)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modal de Cadastro de Operador */}
        <Modal
          visible={showCadastro}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCadastro(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Novo Operador</Text>

              <TextInput
                placeholder="Nome completo"
                placeholderTextColor="#aaa"
                style={styles.input}
                value={opNome}
                onChangeText={setOpNome}
              />
              <TextInput
                placeholder="Usuário"
                placeholderTextColor="#aaa"
                style={styles.input}
                autoCapitalize="none"
                value={opUser}
                onChangeText={setOpUser}
              />
              <TextInput
                placeholder="E-mail (opcional)"
                placeholderTextColor="#aaa"
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
                value={opEmail}
                onChangeText={setOpEmail}
              />
              <TextInput
                placeholder="Senha"
                placeholderTextColor="#aaa"
                style={styles.input}
                secureTextEntry
                value={opSenha}
                onChangeText={setOpSenha}
              />

              {cadastroErro !== '' && (
                <Text style={styles.error}>{cadastroErro}</Text>
              )}

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  style={[styles.button, { flex: 1, backgroundColor: '#2f8f4e' }]}
                  onPress={handleCadastroOperador}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator />
                  ) : (
                    <Text style={styles.buttonText}>Salvar</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, { flex: 1, backgroundColor: '#444' }]}
                  onPress={() => setShowCadastro(false)}
                  disabled={saving}
                >
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Modal Esqueci a Senha */}
        <Modal
          visible={showForgot}
          transparent
          animationType="fade"
          onRequestClose={() => setShowForgot(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Esqueci a senha</Text>
              <TextInput
                placeholder="Seu e-mail (ou usuário)"
                placeholderTextColor="#aaa"
                style={styles.input}
                autoCapitalize="none"
                keyboardType="email-address"
                value={forgotEmail}
                onChangeText={setForgotEmail}
              />
              {forgotErro !== '' && (
                <Text style={styles.error}>{forgotErro}</Text>
              )}

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  style={[styles.button, { flex: 1, backgroundColor: '#2563eb' }]}
                  onPress={handleForgotPassword}
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Solicitar</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, { flex: 1, backgroundColor: '#444' }]}
                  onPress={() => setShowForgot(false)}
                  disabled={forgotLoading}
                >
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0b0b0f',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  logo: { width: 100, height: 100, marginBottom: 12, tintColor: '#4b64c4' },
  title: { fontSize: 26, fontWeight: '600', color: '#4b64c4', marginBottom: 40 },
  form: { width: '100%', maxWidth: 360 },
  input: {
    height: 48,
    backgroundColor: '#16161d',
    borderRadius: 8,
    paddingHorizontal: 16,
    color: '#fff',
    marginBottom: 12,
    borderColor: '#2a2a38',
    borderWidth: 1,
  },
  button: {
    height: 48,
    backgroundColor: '#4b64c4',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontWeight: '500', fontSize: 16 },
  error: { color: '#ff4d4f', marginBottom: 10, textAlign: 'center' },
  linkCenter: { alignItems: 'center' },
  linkText: { color: '#9fa3b7', fontSize: 13, textDecorationLine: 'underline' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#0f1117',
    borderRadius: 12,
    padding: 16,
    borderColor: '#2a2a38',
    borderWidth: 1,
  },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginBottom: 12 },
});

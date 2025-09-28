import api from './api';

export type LoginResponse = {
  token: string; 
};

export async function login(email: string, senha: string): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, senha });
  return data;
}

export type NewUser = {
  nome: string;
  email: string;
  senha: string;
  role?: string;
};

export async function createUser(payload: NewUser) {
  const { data } = await api.post('/usuarios', payload);
  return data;
}

export async function listUsers() {
  const { data } = await api.get('/usuarios');
  return data;
}

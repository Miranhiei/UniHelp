import axios from 'axios';
import { Platform } from 'react-native';


const HOST_ANDROID = 'http://10.0.2.2:8080';
const HOST_IOS     = 'http://localhost:8080';
// Em aparelho físico use: http://SEU_IP_LOCAL:8080
const DEV_BASE = Platform.OS === 'android' ? HOST_ANDROID : HOST_IOS;
export const BASE_URL = __DEV__ ? DEV_BASE : 'https://sua-api-em-producao.com';

export type ChangePasswordDto = {
  userId?: string;             
  oldPassword: string;
  newPassword: string;
};

// Lista de usuários (H2)
export async function fetchUsers() {
  const { data } = await axios.get(`${BASE_URL}/api/usuarios`);
  return Array.isArray(data) ? data : data?.content ?? [];
}


export async function fetchMe() {
  try {
    const { data } = await axios.get(`${BASE_URL}/api/usuarios/me`);
    return data;
  } catch {
  
    const list = await fetchUsers();
    return list?.[0] ?? null;
  }
}

export async function changePassword(userId: string | undefined, dto: ChangePasswordDto) {
  if (userId) {
    // Opção A: por usuário
    const { data } = await axios.patch(`${BASE_URL}/api/usuarios/${userId}/senha`, {
      oldPassword: dto.oldPassword,
      newPassword: dto.newPassword,
    });
    return data;
  } else {
    // Opção B: endpoint global de auth
    const { data } = await axios.post(`${BASE_URL}/api/auth/change-password`, {
      oldPassword: dto.oldPassword,
      newPassword: dto.newPassword,
    });
    return data;
  }
}

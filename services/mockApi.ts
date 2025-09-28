// services/mockApi.ts
export type Item = {
  id: string;
  nome: string;
  status: 'OK' | 'ATENCAO' | 'CRITICO';
  severidade: 'LOW' | 'MEDIUM' | 'HIGH';
  atualizadoEm: string; // ISO
};

export type ItemHistory = {
  id: string;
  evento: string;
  ts: string; // ISO
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

// Erro aleatório controlado (p.ex. 12% das vezes)
function maybeFail(prob = 0.12) {
  if (Math.random() < prob) {
    const e = new Error('Falha de rede simulada');
    // @ts-ignore
    e.code = 'SIMULATED_NET_ERR';
    throw e;
  }
}

// Fonte de dados in-memory
let ITEMS: Item[] = Array.from({ length: 14 }).map((_, i) => ({
  id: String(i + 1),
  nome: `Esteira L${(i % 4) + 1} - Setor ${(i % 3) + 1}`,
  status: (['OK', 'ATENCAO', 'CRITICO'] as const)[i % 3],
  severidade: (['LOW', 'MEDIUM', 'HIGH'] as const)[i % 3],
  atualizadoEm: new Date(Date.now() - i * 3600_000).toISOString(),
}));

export async function getItems(): Promise<Item[]> {
  await delay(600 + Math.random() * 600);
  maybeFail();
  // Em “produção”, viria do fetch/axios. Aqui só clonamos.
  return JSON.parse(JSON.stringify(ITEMS));
}

export async function getItemHistory(id: string): Promise<ItemHistory[]> {
  await delay(500 + Math.random() * 800);
  maybeFail();
  const base = Date.now();
  return Array.from({ length: 8 }).map((_, i) => ({
    id,
    evento: i % 3 === 0 ? 'Microparo' : i % 3 === 1 ? 'Ajuste de sensor' : 'Fluxo normal',
    ts: new Date(base - i * 15 * 60_000).toISOString(),
  }));
}

// Só pra simular que “algo atualizou” no backend
export async function refreshOne(id: string): Promise<Item> {
  await delay(700);
  maybeFail(0.08);
  const idx = ITEMS.findIndex((x) => x.id === id);
  if (idx === -1) throw new Error('Item não encontrado');
  const next: Item = {
    ...ITEMS[idx],
    atualizadoEm: new Date().toISOString(),
    // gira status/severidade
    status: ITEMS[idx].status === 'OK' ? 'ATENCAO' : ITEMS[idx].status === 'ATENCAO' ? 'CRITICO' : 'OK',
    severidade: ITEMS[idx].severidade === 'LOW' ? 'MEDIUM' : ITEMS[idx].severidade === 'MEDIUM' ? 'HIGH' : 'LOW',
  };
  ITEMS[idx] = next;
  return JSON.parse(JSON.stringify(next));
}

export async function refreshAll(): Promise<Item[]> {
  await delay(900);
  maybeFail(0.1);
  for (let i = 0; i < ITEMS.length; i++) {
    if (Math.random() < 0.4) {
      ITEMS[i] = {
        ...ITEMS[i],
        atualizadoEm: new Date().toISOString(),
      };
    }
  }
  return JSON.parse(JSON.stringify(ITEMS));
}

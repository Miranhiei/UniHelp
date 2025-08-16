import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeIn,
  ZoomIn,
  Layout,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

type Severity = 'Crítico' | 'Alto' | 'Médio' | 'Baixo';
type Status = 'Pendente' | 'Em andamento' | 'Resolvido';
type FilterKey = 'Hoje' | '24h' | '7d';

type AlertItem = {
  id: string;
  titulo: string;
  local: string;
  timestamp: string; // ISO
  severidade: Severity;
  status: Status;
};

/** MOCK — use ISO para filtros ficarem corretos */
const RAW_DATA: AlertItem[] = [
  { id: '1', titulo: 'Sensor de presença intermitente', local: 'Esteira 3', timestamp: new Date().toISOString(), severidade: 'Médio', status: 'Pendente' },
  { id: '2', titulo: 'Vibração alta - Zona 2',         local: 'Esteira 1', timestamp: new Date(Date.now() - 2 * 3600_000).toISOString(), severidade: 'Alto', status: 'Em andamento' },
  { id: '3', titulo: 'Microparo por acúmulo',           local: 'AGV 5',     timestamp: new Date(Date.now() - 6 * 3600_000).toISOString(), severidade: 'Baixo', status: 'Resolvido' },
  { id: '4', titulo: 'Temperatura fora da faixa',       local: 'Linha 3',   timestamp: new Date(Date.now() - 26 * 3600_000).toISOString(), severidade: 'Crítico', status: 'Pendente' },
  { id: '5', titulo: 'Falha no encoder',                local: 'Esteira 2', timestamp: new Date(Date.now() - 3 * 24 * 3600_000).toISOString(), severidade: 'Alto', status: 'Resolvido' },
  { id: '6', titulo: 'Densidade fora do padrão',        local: 'Linha 4',   timestamp: new Date(Date.now() - 6 * 24 * 3600_000).toISOString(), severidade: 'Médio', status: 'Em andamento' },
];

const FILTERS: FilterKey[] = ['Hoje', '24h', '7d'];

export default function HistoryScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterKey>('Hoje');

  const filtered = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    let cutoff = 0;
    if (filter === 'Hoje') cutoff = startOfToday;
    if (filter === '24h') cutoff = now.getTime() - 24 * 3600_000;
    if (filter === '7d')  cutoff = now.getTime() - 7 * 24 * 3600_000;

    return RAW_DATA
      .filter(a => new Date(a.timestamp).getTime() >= cutoff)
      .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
  }, [filter]);

  const counters = useMemo(() => {
    const total = filtered.length;
    return {
      total,
      pend: filtered.filter(a => a.status === 'Pendente').length,
      emAnd: filtered.filter(a => a.status === 'Em andamento').length,
      res: filtered.filter(a => a.status === 'Resolvido').length,
    };
  }, [filtered]);

  return (
    <View style={styles.container}>
      {/* HEADER + FILTROS */}
      <Animated.View
        entering={FadeIn.duration(180)}
        layout={Layout.springify()}
        style={styles.headerRow}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#3B82F6" />
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>

        <View style={styles.filtersRow}>
          {FILTERS.map((f, idx) => (
            <FilterChip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} index={idx} />
          ))}
        </View>
      </Animated.View>

      {/* RESUMO */}
      <Animated.View
        entering={FadeInDown.duration(300)}
        layout={Layout.springify()}
        style={styles.summaryRow}
      >
        <SummaryBadge label="Total" value={counters.total} />
        <SummaryBadge label="Pendente" value={counters.pend} tint="#f97316" />
        <SummaryBadge label="Em andamento" value={counters.emAnd} tint="#f59e0b" />
        <SummaryBadge label="Resolvido" value={counters.res} tint="#22c55e" />
      </Animated.View>

      {/* LISTA VIRTUALIZADA */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        windowSize={8}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        removeClippedSubviews
        contentContainerStyle={{ paddingBottom: 28 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.delay(index * 60).springify()}
            layout={Layout.springify()}
            style={styles.card}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.alertTitle}>{item.titulo}</Text>
              <SeverityBadge level={item.severidade} />
            </View>

            <Text style={styles.meta}>📍 {item.local}</Text>
            <Text style={styles.meta}>🕒 {formatTime(item.timestamp)}</Text>

            <View style={styles.badgeRow}>
              <StatusBadge status={item.status} />
            </View>
          </Animated.View>
        )}
        ListEmptyComponent={
          <Animated.View entering={ZoomIn.duration(200)} style={styles.emptyBox}>
            <Text style={styles.emptyText}>Sem registros neste período.</Text>
          </Animated.View>
        }
      />
    </View>
  );
}

function FilterChip({ label, active, onPress, index }: { label: FilterKey; active: boolean; onPress: () => void; index: number }) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(active ? 1.05 : 1, { duration: 120 }) }],
    borderColor: active ? '#3B82F6' : '#1f2937',
    backgroundColor: active ? '#0f172a' : '#0b1220',
  }));
  return (
    <AnimatedTouchable onPress={onPress} style={[styles.chip, animatedStyle]} entering={FadeInDown.delay(index * 70)}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </AnimatedTouchable>
  );
}
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function SummaryBadge({ label, value, tint = '#64748b' }: { label: string; value: number; tint?: string }) {
  return (
    <View style={[styles.summaryBadge, { borderColor: tint }]}>
      <Text style={[styles.summaryValue]}>{value}</Text>
      <Text style={[styles.summaryLabel, { color: tint }]}>{label}</Text>
    </View>
  );
}

function SeverityBadge({ level }: { level: Severity }) {
  const map: Record<Severity, { bg: string; fg: string }> = {
    'Crítico': { bg: '#450a0a', fg: '#fca5a5' },
    'Alto':    { bg: '#3a0a0a', fg: '#fb7185' },
    'Médio':   { bg: '#1f2937', fg: '#93c5fd' },
    'Baixo':   { bg: '#052e16', fg: '#86efac' },
  };
  const { bg, fg } = map[level];
  return (
    <View style={[styles.pill, { backgroundColor: bg, borderColor: fg }]}>
      <Text style={[styles.pillText, { color: fg }]}>{level}</Text>
    </View>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const map: Record<Status, { bg: string; fg: string; dot: string }> = {
    'Pendente':     { bg: '#311b09', fg: '#fdba74', dot: '#f97316' },
    'Em andamento': { bg: '#3a2a08', fg: '#fcd34d', dot: '#f59e0b' },
    'Resolvido':    { bg: '#052e16', fg: '#86efac', dot: '#22c55e' },
  };
  const { bg, fg, dot } = map[status];
  return (
    <View style={[styles.statusPill, { backgroundColor: bg, borderColor: fg }]}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <Text style={[styles.pillText, { color: fg }]}>{status}</Text>
    </View>
  );
}

function formatTime(iso: string) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} ${hh}:${mi}`;
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', padding: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  backButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  backText: { color: '#3B82F6', fontSize: 14, marginLeft: 6 },

  filtersRow: { flexDirection: 'row', columnGap: 8 },

  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#0b1220',
    borderWidth: 1,
  },
  chipText: { color: '#94a3b8', fontSize: 12 },
  chipTextActive: { color: '#60a5fa', fontWeight: '700' },

  summaryRow: { flexDirection: 'row', gap: 8, marginVertical: 10 },
  summaryBadge: {
    flex: 1,
    backgroundColor: '#0b1220',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: { fontSize: 18, fontWeight: '800', color: '#e5e7eb' },
  summaryLabel: { fontSize: 11, marginTop: 2 },

  card: {
    backgroundColor: '#0b1220',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
    padding: 12,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  alertTitle: { color: '#E5E7EB', fontWeight: '700', fontSize: 15 },

  meta: { color: '#9CA3AF', fontSize: 12, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },

  pill: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  pillText: { fontSize: 11, fontWeight: '700' },

  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 999 },

  emptyBox: { marginTop: 40, alignItems: 'center' },
  emptyText: { color: '#94A3B8' },
});

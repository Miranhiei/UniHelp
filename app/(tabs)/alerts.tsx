import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput,
  RefreshControl, Modal, Animated, Easing
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";


const BG = "#0B1224";
const CARD = "#111A33";
const CARD_BORDER = "#1A2547";
const TEXT = "#E8ECF8";
const TEXT_MUTED = "#9FB1D1";
const PRIMARY = "#3B82F6";
const SUCCESS = "#22C55E";
const WARN = "#F59E0B";
const DANGER = "#F87171";


type Priority = "alta" | "media" | "baixa";
type Status = "aberto" | "resolvido";

type AlertItem = {
  id: string;
  titulo: string;
  setor: string;
  prioridade: Priority;
  horario: string; // "14:05"
  status: Status;
  descricao: string;
};


const SEED: AlertItem[] = [
  { id: "A-1021", titulo: "Divergência de peso", setor: "Linha 4", prioridade: "alta",  horario: "13:48", status: "aberto",   descricao: "Sensor de pesagem reportou variação acima do limiar em 3 leituras." },
  { id: "A-1019", titulo: "Desalinhamento da esteira", setor: "Linha 2", prioridade: "media", horario: "13:32", status: "aberto", descricao: "Esteira lateral com leve arraste; solicitar ajuste fino." },
  { id: "A-1017", titulo: "Baixa densidade", setor: "Linha 3", prioridade: "baixa", horario: "12:59", status: "aberto", descricao: "Densidade média 2% abaixo do padrão; monitorar." },
  { id: "A-1012", titulo: "Falha leitora de código", setor: "Expedição", prioridade: "media", horario: "12:10", status: "resolvido", descricao: "Câmera reiniciada; leitura normalizada." },
];

export default function AlertsScreen() {
  const router = useRouter();


  const [query, setQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState<Priority | "todas">("todas");
  const [tab, setTab] = useState<Status | "todos">("todos");
  const [data, setData] = useState<AlertItem[]>(SEED);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<AlertItem | null>(null);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(8)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [fade, slide]);

  // busca + filtro
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((a) => {
      const matchesQ =
        !q ||
        a.titulo.toLowerCase().includes(q) ||
        a.setor.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q);
      const matchesPr = filterPriority === "todas" || a.prioridade === filterPriority;
      const matchesTab = tab === "todos" || a.status === tab;
      return matchesQ && matchesPr && matchesTab;
    });
  }, [data, query, filterPriority, tab]);

  const counters = useMemo(() => {
    const aberto = data.filter((d) => d.status === "aberto").length;
    const resolvido = data.filter((d) => d.status === "resolvido").length;
    return { total: data.length, aberto, resolvido };
  }, [data]);

  const onRefresh = async () => {
    setRefreshing(true);
    
    await new Promise((r) => setTimeout(r, 800));
    setRefreshing(false);
  };

  const toggleResolve = (id: string) => {
    setData((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === "aberto" ? "resolvido" : "aberto" } : a
      )
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.replace("/welcome")} activeOpacity={0.85}>
          <Ionicons name="arrow-back" size={18} color={TEXT} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alertas</Text>
        <TouchableOpacity style={styles.iconBtn} onPress={onRefresh} activeOpacity={0.85}>
          <Ionicons name="refresh" size={18} color={TEXT} />
        </TouchableOpacity>
      </Animated.View>

      {/* KPIs rápidos */}
      <Animated.View style={[styles.kpis, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <Kpi label="Total" value={counters.total} color={PRIMARY} />
        <Kpi label="Abertos" value={counters.aberto} color={DANGER} />
        <Kpi label="Resolvidos" value={counters.resolvido} color={SUCCESS} />
      </Animated.View>

      {/* Busca */}
      <Animated.View style={[styles.searchWrap, { opacity: fade, transform: [{ translateY: slide }] }]}>
        <Ionicons name="search" size={16} color={TEXT_MUTED} />
        <TextInput
          placeholder="Buscar por título, setor ou ID..."
          placeholderTextColor={TEXT_MUTED}
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={16} color={TEXT_MUTED} />
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Tabs status */}
      <View style={styles.tabs}>
        <Tab label="Todos" active={tab === "todos"} onPress={() => setTab("todos")} />
        <Tab label="Abertos" active={tab === "aberto"} onPress={() => setTab("aberto")} />
        <Tab label="Resolvidos" active={tab === "resolvido"} onPress={() => setTab("resolvido")} />
      </View>

      {/* Filtros de prioridade */}
      <View style={styles.filters}>
        {(["todas", "alta", "media", "baixa"] as const).map((p) => (
          <Chip key={p} text={p === "todas" ? "Prioridade: todas" : `P${p}`} active={filterPriority === p} onPress={() => setFilterPriority(p as any)} />
        ))}
      </View>

      {/* Lista */}
      <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: slide }] }}>
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl tintColor={TEXT_MUTED} refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={{ paddingBottom: 14 }}
          renderItem={({ item, index }) => (
            <AlertRow
              item={item}
              index={index}
              onPress={() => setSelected(item)}
              onToggle={() => toggleResolve(item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={{ alignItems: "center", padding: 24 }}>
              <Ionicons name="checkmark-done-circle" size={28} color={TEXT_MUTED} />
              <Text style={{ color: TEXT_MUTED, marginTop: 6 }}>Nenhum alerta encontrado</Text>
            </View>
          }
        />
      </Animated.View>

      {/* Modal detalhe */}
      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selected?.titulo}</Text>
              <TouchableOpacity onPress={() => setSelected(null)}><Ionicons name="close" size={18} color={TEXT} /></TouchableOpacity>
            </View>
            <View style={styles.tagRow}>
              <PriorityTag p={selected?.prioridade || "baixa"} />
              <StatusTag s={selected?.status || "aberto"} />
              <View style={styles.tag}><Ionicons name="time" size={12} color={TEXT_MUTED} /><Text style={styles.tagTxt}>{selected?.horario}</Text></View>
              <View style={styles.tag}><Ionicons name="business" size={12} color={TEXT_MUTED} /><Text style={styles.tagTxt}>{selected?.setor}</Text></View>
            </View>
            <Text style={styles.desc}>{selected?.descricao}</Text>

            <TouchableOpacity
              style={[styles.primaryBtn, { backgroundColor: selected?.status === "aberto" ? SUCCESS : PRIMARY }]}
              onPress={() => { if (selected) toggleResolve(selected.id); setSelected(null); }}
              activeOpacity={0.9}
            >
              <MaterialCommunityIcons name={selected?.status === "aberto" ? "check" : "history"} size={16} color="#001428" />
              <Text style={styles.primaryTxt}>{selected?.status === "aberto" ? "Marcar como resolvido" : "Reabrir alerta"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Kpi({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.tab, active && styles.tabActive]} onPress={onPress} activeOpacity={0.9}>
      <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function Chip({ text, active, onPress }: { text: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{text}</Text>
    </TouchableOpacity>
  );
}

function PriorityTag({ p }: { p: Priority }) {
  const map = { alta: DANGER, media: WARN, baixa: PRIMARY };
  return <View style={styles.tag}><Ionicons name="warning" size={12} color={map[p]} /><Text style={[styles.tagTxt, { color: map[p] }]}>{`P${p}`}</Text></View>;
}
function StatusTag({ s }: { s: Status }) {
  const map = { aberto: DANGER, resolvido: SUCCESS };
  return <View style={styles.tag}><Ionicons name={s === "aberto" ? "alert-circle" : "checkmark-circle"} size={12} color={map[s]} /><Text style={[styles.tagTxt, { color: map[s] }]}>{s}</Text></View>;
}

function AlertRow({ item, index, onPress, onToggle }: { item: AlertItem; index: number; onPress: () => void; onToggle: () => void }) {
  // animação stagger por item
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(6)).current;
  useEffect(() => {
    const delay = 40 * index;
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 260, delay, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 260, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [fade, slide, index]);

  const color = item.prioridade === "alta" ? DANGER : item.prioridade === "media" ? WARN : PRIMARY;

  return (
    <Animated.View style={{ opacity: fade, transform: [{ translateY: slide }] }}>
      <TouchableOpacity style={styles.row} activeOpacity={0.9} onPress={onPress}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{item.titulo}</Text>
          <Text style={styles.rowSub}>{item.setor} • {item.id}</Text>
          <View style={styles.rowBadges}>
            <PriorityTag p={item.prioridade} />
            <StatusTag s={item.status} />
            <View style={styles.tag}><Ionicons name="time" size={12} color={TEXT_MUTED} /><Text style={styles.tagTxt}>{item.horario}</Text></View>
          </View>
        </View>

        <TouchableOpacity style={styles.rowAction} onPress={onToggle} activeOpacity={0.9}>
          <Ionicons name={item.status === "aberto" ? "checkmark-done" : "reload"} size={16} color={item.status === "aberto" ? SUCCESS : PRIMARY} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

/* ---------- Estilos ---------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingHorizontal: 14, paddingTop: 12 },

  header: {
    height: 56, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { color: TEXT, fontSize: 16, fontWeight: "800" },

  kpis: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, marginBottom: 8 },
  kpi: {
    width: "32%", backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 12, paddingVertical: 10, alignItems: "center",
  },
  kpiValue: { fontSize: 18, fontWeight: "800" },
  kpiLabel: { color: TEXT_MUTED, fontSize: 11, marginTop: 2 },

  searchWrap: {
    height: 36, borderRadius: 10, backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER,
    flexDirection: "row", alignItems: "center", paddingHorizontal: 10, gap: 8, marginBottom: 8,
  },
  searchInput: { flex: 1, color: TEXT, fontSize: 13 },

  tabs: { flexDirection: "row", gap: 8, marginBottom: 8 },
  tab: {
    paddingHorizontal: 10, height: 28, borderRadius: 999, borderWidth: 1, borderColor: CARD_BORDER, backgroundColor: CARD, alignItems: "center", justifyContent: "center",
  },
  tabActive: { backgroundColor: "#0F1A35", borderColor: CARD_BORDER },
  tabTxt: { color: TEXT_MUTED, fontSize: 12 },
  tabTxtActive: { color: TEXT },

  filters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: { paddingHorizontal: 10, height: 26, borderRadius: 999, borderWidth: 1, borderColor: CARD_BORDER, backgroundColor: CARD, alignItems: "center", justifyContent: "center" },
  chipActive: { backgroundColor: "#0F1A35" },
  chipTxt: { color: TEXT_MUTED, fontSize: 11 },
  chipTxtActive: { color: TEXT },

  row: {
    flexDirection: "row", gap: 10, alignItems: "center",
    backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 12, padding: 12, marginBottom: 10,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 2 },
  rowTitle: { color: TEXT, fontWeight: "700", fontSize: 14 },
  rowSub: { color: TEXT_MUTED, fontSize: 11, marginTop: 2 },
  rowBadges: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  tag: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, height: 22, borderRadius: 999, backgroundColor: "#0F1A35", borderWidth: 1, borderColor: CARD_BORDER },
  tagTxt: { color: TEXT_MUTED, fontSize: 11 },

  rowAction: {
    width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: CARD_BORDER, alignItems: "center", justifyContent: "center", backgroundColor: "#0F1A35",
  },

  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" },
  modalCard: { width: "88%", backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 14, padding: 14 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalTitle: { color: TEXT, fontSize: 16, fontWeight: "800" },
  desc: { color: TEXT, marginTop: 10, lineHeight: 20 },

  primaryBtn: { height: 36, borderRadius: 10, backgroundColor: PRIMARY, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6, marginTop: 12 },
  primaryTxt: { color: "#001428", fontWeight: "800", fontSize: 13 },
});

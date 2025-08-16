import { Entypo, Feather, FontAwesome5, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useRef } from "react";
import {
  Animated,
  BackHandler,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Defs, LinearGradient, Path, Polyline, Stop } from "react-native-svg";

const BG = "#0F172A";
const CARD = "#1E293B";
const CARD_BORDER = "#263142";
const TEXT = "#E2E8F0";
const TEXT_MUTED = "#94A3B8";
const PRIMARY = "#3B82F6";
const ACCENT = "#22C55E";
const WARN = "#FACC15";
const DANGER = "#F87171";

type CardProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
  onPress?: () => void;
};

/** Sparkline simples (dados normalizados) */
function Sparkline({
  data,
  width = 140,
  height = 44,
  stroke = PRIMARY,
}: {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = data.length > 1 ? width / (data.length - 1) : width;

  const points = data.map((d, i) => {
    const x = i * step;
    const y = height - ((d - min) / range) * height;
    return `${x},${y}`;
  });

  // área sob a linha
  const pathD = (() => {
    if (!points.length) return "";
    const start = points[0].split(",").map(Number);
    let d = `M ${start[0]} ${start[1]}`;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i].split(",").map(Number);
      d += ` L ${x} ${y}`;
    }
    d += ` L ${width} ${height} L 0 ${height} Z`;
    return d;
  })();

  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="grad" x1="0" y1="0" x2="0" y2={height.toString()}>
          <Stop offset="0" stopColor={stroke} stopOpacity="0.25" />
          <Stop offset="1" stopColor={stroke} stopOpacity="0" />
        </LinearGradient>
      </Defs>
      <Path d={pathD} fill="url(#grad)" />
      <Polyline
        points={points.join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function DashboardScreen() {
  const router = useRouter();

  // Android back → /welcome
  useEffect(() => {
    const backAction = () => {
      router.replace("/welcome");
      return true;
    };
    const bh = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => bh.remove();
  }, [router]);

  // animação de entrada dos cards
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(10)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(slide, { toValue: 0, duration: 350, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
    ]).start();
  }, [fade, slide]);

  const series = useMemo(() => [98, 102, 110, 108, 115, 120, 118, 130, 128, 140, 137, 145], []);
  const perf = 0.87; // 87%

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 24 }}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.replace("/welcome")} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={18} color={TEXT} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Dashboard</Text>

        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/camera")} activeOpacity={0.8}>
          <Feather name="video" size={18} color={TEXT} />
        </TouchableOpacity>
      </View>

      {/* TÍTULO */}
      <Text style={styles.title}>📊 Visão Geral</Text>

      {/* PRODUÇÃO EM TEMPO REAL */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚚 Produção em Tempo Real</Text>

        <Animated.View style={{ transform: [{ translateY: slide }], opacity: fade }}>
          <View style={styles.grid}>
            <Card
              icon={<MaterialCommunityIcons name="package-variant" size={26} color={PRIMARY} />}
              label="Fardos Processados"
              value="128"
              onPress={() => router.push("/history")}
            />
            <Card
              icon={<MaterialCommunityIcons name="alert" size={26} color={WARN} />}
              label="Alertas Ativos"
              value="03"
              onPress={() => router.push("/alerts")}
            />
            <Card
              icon={<FontAwesome5 name="robot" size={24} color={ACCENT} />}
              label="AGVs Ativos"
              value="05"
            />
            <Card
              icon={<Ionicons name="timer" size={24} color={PRIMARY} />}
              label="Tempo de Ciclo"
              value="2m45s"
            />
          </View>
        </Animated.View>
      </View>

      {/* GRÁFICOS / INDICADORES */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Indicadores de Eficiência</Text>

        <View style={[styles.cardWide, { alignItems: "center" }]}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Últimos 60 min</Text>
            <Text style={[styles.badge, { color: ACCENT }]}>+6.1%</Text>
          </View>
          <Sparkline data={series} width={260} height={56} stroke={PRIMARY} />
          <Text style={styles.mutedSmall}>volume por minuto</Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.cardWide}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Entypo name="bar-graph" size={18} color={ACCENT} />
                <Text style={[styles.cardTitle, { marginLeft: 8 }]}>Performance Geral</Text>
              </View>
              <Text style={styles.cardValue}>{Math.round(perf * 100)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${perf * 100}%` }]} />
            </View>
            <Text style={styles.mutedSmall}>meta: 90%</Text>
          </View>

          <View style={styles.cardWide}>
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <Entypo name="clock" size={18} color={DANGER} />
                <Text style={[styles.cardTitle, { marginLeft: 8 }]}>Atrasos</Text>
              </View>
              <Text style={styles.cardValue}>4 registros</Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: "#2A1E24" }]}>
              <View style={[styles.progressFill, { width: "35%", backgroundColor: DANGER }]} />
            </View>
            <Text style={styles.mutedSmall}>últimas 24h</Text>
          </View>
        </View>
      </View>

      <Text style={styles.footer}>🔄 Dados atualizados a cada 30 segundos.</Text>
    </ScrollView>
  );
}

function Card({ icon, label, value, onPress }: CardProps) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <View style={styles.cardIcon}>{icon}</View>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, padding: 16 },

  headerRow: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: CARD,
    borderWidth: 1, borderColor: CARD_BORDER,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  headerTitle: { color: TEXT, fontSize: 16, fontWeight: "700" },

  title: {
    fontSize: 22, color: PRIMARY, fontWeight: "800", textAlign: "center",
    marginBottom: 18,
  },

  section: { marginBottom: 22 },
  sectionTitle: { color: TEXT, fontSize: 16, fontWeight: "700", marginBottom: 10 },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },

  card: {
    width: "48%", backgroundColor: CARD, borderRadius: 14,
    padding: 14, marginBottom: 12, alignItems: "center",
    borderWidth: 1, borderColor: CARD_BORDER,
  },
  cardIcon: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: "#162235",
    alignItems: "center", justifyContent: "center", marginBottom: 8,
  },
  cardLabel: { color: TEXT_MUTED, marginTop: 2 },
  cardValue: { color: TEXT, fontSize: 20, fontWeight: "bold", marginTop: 4 },

  cardWide: {
    width: "100%",
    backgroundColor: CARD,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    marginBottom: 12,
  },
  cardTitle: { color: TEXT, fontWeight: "700" },
  mutedSmall: { color: TEXT_MUTED, fontSize: 12, marginTop: 6 },

  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", width: "100%" },
  rowCenter: { flexDirection: "row", alignItems: "center" },

  progressBar: {
    height: 8,
    backgroundColor: "#162235",
    borderRadius: 6,
    overflow: "hidden",
    marginTop: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: ACCENT,
    borderRadius: 6,
  },

  footer: { textAlign: "center", color: TEXT_MUTED, fontSize: 12, marginTop: 4 },
});

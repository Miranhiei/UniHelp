import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, Feather, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";

const BG = "#0B1224";
const CARD = "#111A33";
const CARD_BORDER = "#1A2547";
const TEXT = "#E8ECF8";
const TEXT_MUTED = "#9FB1D1";
const PRIMARY = "#3B82F6";

type TileProps = {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onPress: () => void;
  delay?: number;
};

function AnimatedTile({ title, subtitle, icon, onPress, delay = 0 }: TileProps) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(8)).current;
  const press = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 300, delay, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [fade, slide, delay]);

  const scale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] });

  return (
    <Animated.View style={{ transform: [{ translateY: slide }, { scale }], opacity: fade, width: "48%" }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={() => Animated.timing(press, { toValue: 1, duration: 90, useNativeDriver: true }).start()}
        onPressOut={() => Animated.timing(press, { toValue: 0, duration: 120, useNativeDriver: true }).start()}
        onPress={onPress}
        style={styles.tile}
      >
        <View style={styles.tileLeft}>
          <View style={styles.iconWrap}>{icon}</View>
          <View>
            <Text style={styles.tileTitle}>{title}</Text>
            {subtitle ? <Text style={styles.tileSub}>{subtitle}</Text> : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={TEXT_MUTED} />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function WelcomeScreen() {
  const router = useRouter();

  // animações do header
  const hFade = useRef(new Animated.Value(0)).current;
  const hSlide = useRef(new Animated.Value(-6)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(hFade, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(hSlide, { toValue: 0, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [hFade, hSlide]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View style={[styles.header, { opacity: hFade, transform: [{ translateY: hSlide }] }]}>
        <View>
          <Text style={styles.hello}>Bem‑vindo ao</Text>
          <Text style={styles.brand}>UniHelp</Text>
        </View>

        <TouchableOpacity style={styles.avatar} activeOpacity={0.9} onPress={() => router.push("/profile")}>
          <Ionicons name="person" size={16} color={TEXT} />
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.subtitle}>Escolha uma funcionalidade:</Text>

      {/* Grid compacto 2×2 com animações */}
      <View style={styles.grid}>
        <AnimatedTile
          title="Dashboard"
          subtitle="Visão geral"
          icon={<Feather name="trending-up" size={16} color={PRIMARY} />}
          onPress={() => router.push("/dashboard")}
          delay={60}
        />
        <AnimatedTile
          title="Alertas"
          subtitle="Pendências"
          icon={<Ionicons name="alert-circle" size={16} color="#F87171" />}
          onPress={() => router.push("/alerts")}
          delay={120}
        />
        <AnimatedTile
          title="Relatórios"
          subtitle="PDF/CSV"
          icon={<MaterialCommunityIcons name="file-chart" size={16} color="#38BDF8" />}
          onPress={() => router.push("/reports")}
          delay={180}
        />
        <AnimatedTile
          title="Chatbot"
          subtitle="Assistente"
          icon={<FontAwesome5 name="robot" size={14} color="#22C55E" />}
          onPress={() => router.push("/chatbot")}
          delay={240}
        />
      </View>
    </View>
  );
}

const TILE_H = 60; // menor que antes

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingHorizontal: 16, paddingTop: 18 },

  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  hello: { color: TEXT_MUTED, fontSize: 12 },
  brand: { color: TEXT, fontSize: 20, fontWeight: "800", letterSpacing: 0.3 },

  avatar: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: "center", justifyContent: "center",
    backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER,
  },

  subtitle: { color: TEXT_MUTED, fontSize: 11, marginBottom: 10 },

  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },

  tile: {
    height: TILE_H,
    backgroundColor: CARD,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    paddingHorizontal: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tileLeft: { flexDirection: "row", alignItems: "center", gap: 10 },

  iconWrap: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: "#0F1A35",
    alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: CARD_BORDER,
  },

  tileTitle: { color: TEXT, fontSize: 13, fontWeight: "700" },
  tileSub: { color: TEXT_MUTED, fontSize: 10, marginTop: 1 },
});

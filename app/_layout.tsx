// app/_layout.tsx
import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform, Animated } from "react-native";
import { Stack, usePathname, useRouter } from "expo-router";

const BG = "#0B1224";
const CARD = "#111A33";
const CARD_BORDER = "#1A2547";
const TEXT = "#E8ECF8";
const TEXT_MUTED = "#9FB1D1";
const BAR_HEIGHT = 56;

const TABS = [
  { key: "inicial",   label: "inicial",   emoji: "🌫️", route: "/welcome"   },
  { key: "dashboard", label: "Dashboard", emoji: "📊", route: "/dashboard" },
  { key: "history",   label: "Histórico", emoji: "🕘", route: "/history"   },
  { key: "chatbot",   label: "Chatbot",   emoji: "🤖", route: "/chatbot"   },
];

function TabItem({
  label, emoji, active, onPress,
}: { label: string; emoji: string; active: boolean; onPress: () => void }) {
  const scale = useRef(new Animated.Value(active ? 1.2 : 1)).current;
  const translateY = useRef(new Animated.Value(active ? -1 : 0)).current;
  const opacity = useRef(new Animated.Value(active ? 1 : 0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, { toValue: active ? 1.2 : 1, duration: 160, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: active ? -1 : 0, duration: 160, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: active ? 1 : 0.85, duration: 160, useNativeDriver: true }),
    ]).start();
  }, [active]);

  return (
    <TouchableOpacity style={styles.tabItem} activeOpacity={0.85} onPress={onPress}>
      <Animated.Text style={[styles.tabEmoji, { transform: [{ scale }, { translateY }], opacity }]}>{emoji}</Animated.Text>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function BottomBar() {
  const pathname = usePathname();
  const router = useRouter();
  const isActive = (route: string) => pathname === route || pathname?.startsWith(route + "/");

  return (
    <View style={styles.bottomBar}>
      {TABS.map((t) => (
        <TabItem
          key={t.key}
          label={t.label}
          emoji={t.emoji}
          active={isActive(t.route)}
          onPress={() => router.push(t.route as any)}
        />
      ))}
    </View>
  );
}

export default function RootLayout() {
  const pathname = usePathname();
// depois — inclui /TelaLogin e deixa robusto (case-insensitive)
const hideOnRoutes = ["/TelaLogin", "/login", "/signin", "/auth",];

const norm = (p?: string) => (p || "").toLowerCase().replace(/\/+$/, "");
const path = norm(pathname);

const showBar = !hideOnRoutes
  .map(norm)
  .some((r) => path === r || path.startsWith(r + "/"));


  return (
    <View style={styles.root}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: BG,
            // só dá espaço extra quando a barra existe
            paddingBottom: showBar ? BAR_HEIGHT + (Platform.OS === "ios" ? 6 : 0) : 0,
          },
        }}
      />
      {showBar ? <BottomBar /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  bottomBar: {
    position: "absolute", left: 0, right: 0, bottom: 0, height: BAR_HEIGHT,
    flexDirection: "row", alignItems: "center", justifyContent: "space-around",
    backgroundColor: CARD, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: CARD_BORDER,
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", height: "100%" },
  tabEmoji: { fontSize: 14, color: TEXT },
  tabLabel: { color: TEXT_MUTED, fontSize: 12, marginTop: 2 },
  tabLabelActive: { color: TEXT },
});

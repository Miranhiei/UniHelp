import React, { useRef, useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, KeyboardAvoidingView, Platform, Animated, Easing, Dimensions
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* Tema */
const BG = "#0B1224";
const CARD = "#111A33";
const CARD_BORDER = "#1A2547";
const PRIMARY = "#4B64FF";
const PRIMARY_ALT = "#00D4FF";
const TEXT = "#E8ECF8";
const TEXT_MUTED = "#9FB1D1";

/* API */
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyCWXAYF9tb8AuNYSwCH5fpe9mruFOxevB8";

const SYSTEM_INSTRUCTION =
  "Você está atuando como assistente virtual do sistema UniHelp da Unilever. Forneça respostas claras e objetivas. Utilize linguagem formal e seja direto. Abaixo estão exemplos do tipo de perguntas que você pode receber:\n" +
  "- Quantos fardos foram detectados como anormais hoje?\n" +
  "- Como posso corrigir um desalinhamento na esteira?\n" +
  "- Me informe os 3 principais erros registrados no turno anterior.\n" +
  "- Quantos produtos passaram pela esteira nas últimas 2 horas?\n" +
  "- Qual o procedimento em caso de alerta de densidade?\n" +
  "- Como redefinir o sensor de alinhamento?\n" +
  "- Me envie o relatório de produtividade da linha 4.\n" +
  "- O que significa o erro E-021 no sensor de pesagem?\n" +
  "- Como acessar o painel de alertas?\n" +
  "- Liste os operadores ativos neste turno.\n\n" +
  "Responda com base nesse contexto sempre que possível.";

type Sender = "user" | "bot";
type Message = { from: Sender; text: string; id?: number };
type GeminiPart = { text?: string };
type GeminiContent = { parts?: GeminiPart[] };
type GeminiCandidate = { content?: GeminiContent };
type GeminiResponse = { candidates?: GeminiCandidate[] };

const STORAGE_KEY = "@unihelp_chat_history_v1";

/* “Digitando…” */
function TypingDots(): JSX.Element {
  const d1 = useRef(new Animated.Value(0)).current;
  const d2 = useRef(new Animated.Value(0)).current;
  const d3 = useRef(new Animated.Value(0)).current;
  const animate = (v: Animated.Value, delay: number) =>
    Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 380, easing: Easing.linear, useNativeDriver: true, delay }),
      Animated.timing(v, { toValue: 0, duration: 380, easing: Easing.linear, useNativeDriver: true }),
    ]));
  useEffect(() => { const a1=animate(d1,0),a2=animate(d2,140),a3=animate(d3,280); a1.start();a2.start();a3.start(); return ()=>{a1.stop();a2.stop();a3.stop();};}, [d1,d2,d3]);
  const dot = (v: Animated.Value) => ({ opacity: v, marginHorizontal: 2, fontSize: 18 as const, color: PRIMARY });
  return <View style={{ flexDirection: "row" }}><Animated.Text style={dot(d1)}>•</Animated.Text><Animated.Text style={dot(d2)}>•</Animated.Text><Animated.Text style={dot(d3)}>•</Animated.Text></View>;
}

/* Pulso online */
function StatusPulse(): JSX.Element {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.15, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 800, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    ); loop.start(); return () => loop.stop();
  }, [scale]);
  return <Animated.View style={{ transform:[{scale}], width:8, height:8, borderRadius:4, backgroundColor:"#2AD67E" }} />;
}

/* SUGESTÕES */
const SUGGESTIONS: { label: string; prompt: string; emoji: string }[] = [
  { label: "Erros do turno", prompt: "Me informe os 3 principais erros registrados no turno anterior.", emoji: "🧾" },
  { label: "Linha 4", prompt: "Me envie o relatório de produtividade da linha 4.", emoji: "📈" },
  { label: "Operadores", prompt: "Liste os operadores ativos neste turno.", emoji: "👷" },
  { label: "Densidade", prompt: "Qual o procedimento em caso de alerta de densidade?", emoji: "⚠️" },
  { label: "Esteira", prompt: "Como posso corrigir um desalinhamento na esteira?", emoji: "🛠️" },
];

export default function ChatbotScreen(): JSX.Element {
  const router = useRouter();
  const scrollRef = useRef<ScrollView | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Olá! Como posso te ajudar hoje?" },
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const { width } = Dimensions.get("window");
  const isCompact = width < 420;

  // sidebar expand/collapse
  const COLLAPSED = 56;
  const EXPANDED = 180;
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(true);
  const railWidth = useRef(new Animated.Value(EXPANDED)).current;
  const toggleSidebar = () => {
    const to = sidebarExpanded ? COLLAPSED : EXPANDED;
    setSidebarExpanded(!sidebarExpanded);
    Animated.timing(railWidth, { toValue: to, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  };

  // persistência
  useEffect(() => { (async () => {
    try { const raw = await AsyncStorage.getItem(STORAGE_KEY); if (raw) { const restored: Message[] = JSON.parse(raw); if (Array.isArray(restored) && restored.length) setMessages(restored); } }
    catch {}
  })(); }, []);
  useEffect(() => {
    const t = setTimeout(() => { AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(messages)).catch(() => {}); }, 150);
    return () => clearTimeout(t);
  }, [messages]);

  const newChat = async () => {
    const initial: Message[] = [{ from: "bot", text: "Olá! Como posso te ajudar hoje?" }];
    setMessages(initial); setInputText("");
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial)); } catch {}
  };
  const clearChat = async () => { setMessages([]); setInputText(""); try { await AsyncStorage.removeItem(STORAGE_KEY); } catch {} };

  // auto-scroll
  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(t);
  }, [messages, loading]);

  const buildPayload = (userText: string) => {
    const history = messages.map((m) => ({ role: m.from === "user" ? "user" : "model", parts: [{ text: m.text }] }));
    const instructionBlock = { role: "user", parts: [{ text: `${SYSTEM_INSTRUCTION}\n\nPergunta: ${userText}` }] };
    return { contents: [...history, instructionBlock], generationConfig: { temperature: 0.35 } };
  };
  const parseGemini = (data: GeminiResponse): string => {
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const txt = parts.map((p) => p?.text ?? "").filter(Boolean).join("\n").trim();
    return txt || "Erro ao gerar resposta.";
  };

  const handleSend = async (preset?: string): Promise<void> => {
    const text = (preset ?? inputText).trim();
    if (!text || loading) return;
    setMessages((prev) => [...prev, { from: "user", text }]);
    if (!preset) setInputText("");
    setLoading(true);
    const typingId = Date.now();
    setMessages((prev) => [...prev, { from: "bot", text: "__typing__", id: typingId }]);
    try {
      const r = await fetch(GEMINI_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(buildPayload(text)) });
      const data = (await r.json()) as GeminiResponse;
      const reply = parseGemini(data);
      setMessages((prev) => prev.map((m) => (m.id === typingId ? { from: "bot", text: reply } : m)));
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === typingId ? { from: "bot", text: "Erro ao conectar com a IA." } : m)));
    } finally { setLoading(false); }
  };

  const Sidebar = () => {
    if (isCompact) {
      return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10, paddingVertical: 8, gap: 8 }}
          style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderColor: CARD_BORDER }}>
          {SUGGESTIONS.map((s) => (
            <TouchableOpacity key={s.label} onPress={() => handleSend(s.prompt)} activeOpacity={0.85} style={styles.railChip}>
              <Text style={styles.railEmoji}>{s.emoji}</Text>
              <Text style={styles.railText}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      );
    }
    return (
      <Animated.View style={[styles.sideRail, { width: railWidth }]}>
        <View style={styles.railTop}>
          <TouchableOpacity onPress={toggleSidebar} activeOpacity={0.9} style={styles.roundBtn}><Text style={styles.roundBtnTxt}>{sidebarExpanded ? "«" : "»"}</Text></TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 10 }}>
          {SUGGESTIONS.map((s) => (
            <TouchableOpacity key={s.label} onPress={() => handleSend(s.prompt)} activeOpacity={0.85} style={styles.railItem}>
              <Text style={styles.railEmoji}>{s.emoji}</Text>
              {sidebarExpanded && <Text style={styles.railText}>{s.label}</Text>}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>
    );
  };

  const enterHandlers =
    Platform.OS === "web"
      ? {
          multiline: true as const,
          onKeyPress: (e: any) => {
            if (e?.nativeEvent?.key === "Enter" && !e?.nativeEvent?.shiftKey) {
              e.preventDefault?.();
              handleSend();
            }
          },
        }
      : {
          multiline: false as const,
          returnKeyType: "send" as const,
          onSubmitEditing: () => handleSend(),
        };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}>
      <View style={[styles.root, { backgroundColor: BG }]}>
        {/* HEADER (voltar -> welcome) */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push("/welcome")} style={styles.headerIconBtn} activeOpacity={0.8}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Chatbot UniHelp</Text>
            <View style={styles.headerStatus}>
              <StatusPulse />
              <Text style={styles.headerSubtitle}>online</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity onPress={newChat} style={styles.roundBtn} activeOpacity={0.85}>
              <Text style={styles.roundBtnTxt}>⟳</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={clearChat} style={styles.roundBtn} activeOpacity={0.85}>
              <Text style={styles.roundBtnTxt}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* MAIN */}
        <View style={styles.mainRow}>
          <Sidebar />

          {/* Chat */}
          <View style={styles.chatCol}>
            <ScrollView
              ref={scrollRef}
              style={styles.chatContainer}
              contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              {messages.map((msg, i) => {
                const isUser = msg.from === "user";
                const isTyping = msg.text === "__typing__";
                return (
                  <View key={msg.id ?? i} style={[styles.message, isUser ? styles.user : styles.bot]}>
                    {isTyping ? <TypingDots /> : <Text style={styles.messageText}>{msg.text}</Text>}
                  </View>
                );
              })}
              {loading && <ActivityIndicator size="small" color={PRIMARY} style={{ margin: 10 }} />}
            </ScrollView>

            {/* Input */}
            <View style={styles.inputBar}>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input}
                  placeholder={Platform.OS === "web" ? "Digite... (Enter envia • Shift+Enter quebra linha)" : "Digite sua mensagem..."}
                  placeholderTextColor={TEXT_MUTED}
                  value={inputText}
                  onChangeText={setInputText}
                  editable={!loading}
                  {...enterHandlers}
                />
              </View>
              <TouchableOpacity
                style={[styles.sendButton, loading && { opacity: 0.6 }]}
                onPress={() => handleSend()}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.sendIcon}>➤</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

/* Estilos */
const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 8 },

  header: {
    height: 64,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: CARD_BORDER, marginBottom: 6,
  },
  headerIconBtn: { padding: 8, borderRadius: 10, borderWidth: 1, borderColor: CARD_BORDER, backgroundColor: CARD },
  backArrow: { color: TEXT, fontSize: 18, fontWeight: "700" },

  headerCenter: { alignItems: "center", gap: 4 },
  headerTitle: { color: TEXT, fontSize: 18, fontWeight: "800", letterSpacing: 0.3 },
  headerStatus: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerSubtitle: { color: TEXT_MUTED, fontSize: 12 },

  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  roundBtn: { backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  roundBtnTxt: { color: TEXT, fontSize: 16, fontWeight: "800" },

  mainRow: { flex: 1, flexDirection: "row" },

  sideRail: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: CARD_BORDER, paddingHorizontal: 8 },
  railTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 8 },
  railItem: {
    backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 14,
    paddingVertical: 10, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 8,
  },
  railChip: {
    backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 999,
    paddingVertical: 8, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 6,
  },
  railEmoji: { fontSize: 14 },
  railText: { color: TEXT, fontSize: 13, fontWeight: "600" },

  chatCol: { flex: 1 },
  chatContainer: { flex: 1 },

  message: {
    padding: 12, marginVertical: 6, borderRadius: 14, maxWidth: "84%",
    shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  user: { backgroundColor: PRIMARY, alignSelf: "flex-end", borderTopRightRadius: 6 },
  bot: { backgroundColor: CARD, alignSelf: "flex-start", borderTopLeftRadius: 6, borderWidth: 1, borderColor: CARD_BORDER },
  messageText: { color: TEXT, lineHeight: 20 },

  inputBar: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 12, paddingTop: 6, gap: 8 },
  inputWrap: { flex: 1, backgroundColor: CARD, borderWidth: 1, borderColor: CARD_BORDER, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  input: { color: TEXT, maxHeight: 120, lineHeight: 20 },

  sendButton: { backgroundColor: PRIMARY_ALT, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, justifyContent: "center" },
  sendIcon: { color: "#00131A", fontWeight: "800" },
});

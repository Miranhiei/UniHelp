import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="welcome"
      screenOptions={{
        headerShown: false,
        // escondemos a barra nativa porque usamos a custom no app/_layout.tsx
        tabBarStyle: { display: "none" },
        // performance
        lazy: true,
        freezeOnBlur: true,
        // evita “flash” branco entre telas
        sceneStyle: { backgroundColor: "transparent" },
      }}
    >
      {/* As telas precisam existir em app/(tabs)/<name>.tsx */}
      <Tabs.Screen name="welcome" />
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="history" />
      <Tabs.Screen name="chatbot" />
      {/* MVP (lista/ detalhe) -> app/(tabs)/mvp/index.tsx e app/(tabs)/mvp/[id].tsx */}
      <Tabs.Screen name="mvp" />
      {/* Se quiser manter: */}
      <Tabs.Screen name="alerts" />
    </Tabs>
  );
}

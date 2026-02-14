import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

const ATLAS_BLUE = "#005EB8";
const ATLAS_BLUE1 = "#ffffff";
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: ATLAS_BLUE1,
          height: 70,
        },
        headerTitle: "", // 🔴 SEM TEXTO
        headerTintColor: "#fff", // ícone voltar branco
        tabBarActiveTintColor: ATLAS_BLUE,
        tabBarInactiveTintColor: "#999",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="disponiveis"
        options={{
          tabBarLabel: "Disponíveis",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-circle" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="em-uso"
        options={{
          tabBarLabel: "Em uso",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="build" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="manutencao"
        options={{
          tabBarLabel: "Manutenção",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="alert-circle" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="cadastro"
        options={{
          tabBarLabel: "Cadastro",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

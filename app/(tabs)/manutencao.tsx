import { useRouter } from "expo-router";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

export default function Manutencao() {
  const [lista, setLista] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const q = query(
      collection(db, "ferramentas"),
      where("status", "==", "manutencao"),
    );

    return onSnapshot(q, (snap) => {
      setLista(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🔴 Manutenção</Text>

      {lista.map((f) => (
        <Pressable
          key={f.id}
          style={styles.card}
          onPress={() =>
            Alert.alert(f.nome, f.motivoManutencao, [
              {
                text: "Voltar ao almoxarifado",
                onPress: () => router.push(`/ferramenta/${f.id}?acao=devolver`),
              },
              { text: "Cancelar", style: "cancel" },
            ])
          }
        >
          <Text>{f.nome}</Text>
          <Text>🛠 {f.motivoManutencao}</Text>
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
});

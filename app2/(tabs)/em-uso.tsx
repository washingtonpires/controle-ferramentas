import { useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

type Ferramenta = {
  id: string;
  nome: string;
  quantidade: number;
  quantidadeEmUso: number;
  quantidadeManutencao: number;
};

export default function em-uso) {
  const [lista, setLista] = useState<Ferramenta[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "ferramentas"), (snap) => {
      const dados: Ferramenta[] = [];

      snap.docs.forEach((doc) => {
        const f = doc.data() as Ferramenta;

        if (f.quantidadeEmUso > 0) {
          dados.push({ ...f, id: doc.id });
        }
      });

      setLista(dados);
    });

    return unsub;
  }, []);

  function abrirAcoes(f: Ferramenta) {
    Alert.alert(f.nome, "O que deseja fazer?", [
      {
        text: "Voltar para almoxarifado",
        onPress: () => router.push(`/ferramenta/${f.id}?acao=devolver`),
      },
      {
        text: "Enviar para manutenção",
        onPress: () =>
          router.push(`/ferramenta/${f.id}?acao=uso-para-manutencao`),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🔧 Ferramentas em uso</Text>

      {lista.length === 0 && (
        <Text style={styles.empty}>Nenhuma ferramenta em uso</Text>
      )}

      {lista.map((f) => (
        <Pressable key={f.id} style={styles.card} onPress={() => abrirAcoes(f)}>
          <Text style={styles.nome}>{f.nome}</Text>
          <Text style={styles.sub}>Em uso: {f.quantidadeEmUso}</Text>
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  empty: {
    marginTop: 20,
    fontSize: 16,
    color: "#777",
    fontStyle: "italic",
  },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  nome: { fontWeight: "bold", fontSize: 16 },
  sub: { color: "#555" },
});

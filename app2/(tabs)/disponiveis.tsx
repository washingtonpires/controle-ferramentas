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

export default function Disponiveis() {
  const [lista, setLista] = useState<Ferramenta[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "ferramentas"), (snap) => {
      const dados: Ferramenta[] = [];

      snap.docs.forEach((doc) => {
        const f = doc.data() as Ferramenta;

        const disponivel =
          f.quantidade - f.quantidadeEmUso - f.quantidadeManutencao;

        if (disponivel > 0) {
          dados.push({ ...f, id: doc.id });
        }
      });

      setLista(dados);
    });

    return unsub;
  }, []);

  function abrirMenu(f: Ferramenta) {
    Alert.alert(f.nome, "O que deseja fazer?", [
      {
        text: "Colocar em uso",
        onPress: () => router.push(`/ferramenta/${f.id}?acao=uso`),
      },
      {
        text: "Enviar para manutenção",
        onPress: () => router.push(`/ferramenta/${f.id}?acao=manutencao`),
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🟢 Ferramentas disponíveis</Text>

      {lista.length === 0 && (
        <Text style={styles.empty}>Nenhuma ferramenta disponível</Text>
      )}

      {lista.map((f) => {
        const disponivel =
          f.quantidade - f.quantidadeEmUso - f.quantidadeManutencao;

        return (
          <Pressable
            key={f.id}
            style={styles.card}
            onPress={() => abrirMenu(f)}
          >
            <Text style={styles.nome}>{f.nome}</Text>
            <Text style={styles.sub}>Disponível: {disponivel}</Text>
          </Pressable>
        );
      })}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
  },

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

import { useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

export default function Manutencao() {
  const [lista, setLista] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "ferramentas"), (snap) => {
      const dados: any[] = [];

      snap.docs.forEach((doc) => {
        const f = doc.data();
        if (f.quantidadeManutencao > 0) {
          dados.push({ ...f, id: doc.id });
        }
      });

      setLista(dados);
    });

    return unsub;
  }, []);

  function abrirAcoes(f: any) {
    Alert.alert(
      f.nome,
      "O que deseja fazer?",
      [
        {
          text: "Voltar para almoxarifado",
          onPress: () =>
            router.push(`/ferramenta/${f.id}?acao=manutencao-para-almox`),
        },
        {
          text: "Colocar em uso",
          onPress: () =>
            router.push(`/ferramenta/${f.id}?acao=manutencao-para-uso`),
        },
        {
          text: "Cancelar",
          style: "cancel",
        },
      ],
      { cancelable: true },
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🔴 Ferramentas em manutenção</Text>

      {lista.length === 0 && (
        <Text style={styles.empty}>Nenhuma ferramenta em manutenção</Text>
      )}

      {lista.map((f) => (
        <Pressable key={f.id} style={styles.card} onPress={() => abrirAcoes(f)}>
          <Text style={styles.nome}>{f.nome}</Text>
          <Text>Em manutenção: {f.quantidadeManutencao}</Text>
        </Pressable>
      ))}
      {lista.map((f) => (
        <Pressable
          key={f.id}
          style={styles.card}
          onPress={() =>
            router.push(`/ferramenta/${f.id}?acao=manutencao-para-almox`)
          }
        >
          <Text style={styles.nome}>{f.nome}</Text>

          {f.manutencao?.map((m: any, i: number) => (
            <Text key={i} style={styles.sub}>
              🛠️ {m.motivo}
            </Text>
          ))}
        </Pressable>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  empty: { color: "#777", fontStyle: "italic" },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  nome: { fontWeight: "bold", fontSize: 16 },
});

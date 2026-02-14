import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

type Ferramenta = {
  nome: string;
  quantidade: number;
  quantidadeEmUso: number;
  quantidadeManutencao: number;
};

type Acao =
  | "uso"
  | "manutencao"
  | "devolver"
  | "uso-para-manutencao"
  | "manutencao-para-almox"
  | "manutencao-para-uso";

export default function DetalheFerramenta() {
  const { id, acao } = useLocalSearchParams<{
    id: string;
    acao?: Acao;
  }>();

  const router = useRouter();

  /* ===== STATES (ORDEM FIXA) ===== */
  const [ferramenta, setFerramenta] = useState<Ferramenta | null>(null);
  const [modalUso, setModalUso] = useState(false);
  const [modalManut, setModalManut] = useState(false);
  const [nome, setNome] = useState("");
  const [motivo, setMotivo] = useState("");

  // 🔒 trava para impedir execução dupla
  const acaoExecutada = useRef(false);

  /* ===== CARREGA FERRAMENTA ===== */
  useEffect(() => {
    if (!id) return;

    return onSnapshot(doc(db, "ferramentas", id), (snap) => {
      if (snap.exists()) {
        setFerramenta(snap.data() as Ferramenta);
      }
    });
  }, [id]);

  /* ===== DISPARA AÇÃO (UMA ÚNICA VEZ) ===== */
  useEffect(() => {
    if (!acao || !ferramenta) return;
    if (acaoExecutada.current) return;

    acaoExecutada.current = true;

    switch (acao) {
      case "uso":
        setModalUso(true);
        break;

      case "manutencao":
      case "uso-para-manutencao":
        setModalManut(true);
        break;

      case "devolver":
        Alert.alert(
          "Confirmar",
          "Deseja devolver 1 unidade para o almoxarifado?",
          [
            {
              text: "Cancelar",
              style: "cancel",
              onPress: () => router.replace("/"),
            },
            {
              text: "Confirmar",
              onPress: async () => {
                if (ferramenta.quantidadeEmUso <= 0) return;

                await updateDoc(doc(db, "ferramentas", id), {
                  quantidadeEmUso: ferramenta.quantidadeEmUso - 1,
                });

                router.replace("/");
              },
            },
          ],
        );
        break;

      case "manutencao-para-almox":
        Alert.alert("Confirmar", "Voltar 1 unidade para o almoxarifado?", [
          {
            text: "Cancelar",
            style: "cancel",
            onPress: () => router.replace("/"),
          },
          {
            text: "Confirmar",
            onPress: async () => {
              if (ferramenta.quantidadeManutencao <= 0) return;

              await updateDoc(doc(db, "ferramentas", id), {
                quantidadeManutencao: ferramenta.quantidadeManutencao - 1,
              });

              router.replace("/");
            },
          },
        ]);
        break;

      case "manutencao-para-uso":
        Alert.alert("Confirmar", "Enviar 1 unidade para uso?", [
          {
            text: "Cancelar",
            style: "cancel",
            onPress: () => router.replace("/"),
          },
          {
            text: "Confirmar",
            onPress: async () => {
              if (ferramenta.quantidadeManutencao <= 0) return;

              await updateDoc(doc(db, "ferramentas", id), {
                quantidadeManutencao: ferramenta.quantidadeManutencao - 1,
                quantidadeEmUso: ferramenta.quantidadeEmUso + 1,
              });

              router.replace("/");
            },
          },
        ]);
        break;
    }
  }, [acao, ferramenta]);

  /* ===== RESET DA TRAVA AO SAIR ===== */
  useEffect(() => {
    return () => {
      acaoExecutada.current = false;
    };
  }, []);

  if (!ferramenta) {
    return (
      <View style={styles.center}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  const disponivel =
    ferramenta.quantidade -
    ferramenta.quantidadeEmUso -
    ferramenta.quantidadeManutencao;

  /* ===== CONFIRMAÇÕES ===== */

  async function confirmarUso() {
    if (!nome.trim()) {
      Alert.alert("Informe quem vai usar");
      return;
    }

    if (disponivel <= 0) {
      Alert.alert("Sem unidades disponíveis");
      return;
    }

    await updateDoc(doc(db, "ferramentas", id), {
      quantidadeEmUso: ferramenta.quantidadeEmUso + 1,
    });

    setNome("");
    setModalUso(false);
    router.replace("/");
  }

  async function confirmarManutencao() {
    if (!motivo.trim()) {
      Alert.alert("Informe o motivo");
      return;
    }

    if (disponivel <= 0) {
      Alert.alert("Sem unidades disponíveis");
      return;
    }

    await updateDoc(doc(db, "ferramentas", id), {
      quantidadeManutencao: ferramenta.quantidadeManutencao + 1,
    });

    setMotivo("");
    setModalManut(false);
    router.replace("/");
  }
  async function confirmarManutencao() {
    if (!motivo.trim()) {
      Alert.alert("Informe o motivo");
      return;
    }

    // 🔴 VEIO DE EM USO
    if (acao === "uso-para-manutencao") {
      if (ferramenta.quantidadeEmUso <= 0) {
        Alert.alert("Nenhuma unidade em uso");
        return;
      }

      await updateDoc(doc(db, "ferramentas", id), {
        quantidadeEmUso: ferramenta.quantidadeEmUso - 1,
        quantidadeManutencao: ferramenta.quantidadeManutencao + 1,
      });

      setModalManut(false);
      router.replace("/");
      return;
    }

    // 🟢 VEIO DE DISPONÍVEL
    if (disponivel <= 0) {
      Alert.alert("Sem unidades disponíveis");
      return;
    }

    await updateDoc(doc(db, "ferramentas", id), {
      quantidadeManutencao: ferramenta.quantidadeManutencao + 1,
    });

    setModalManut(false);
    router.replace("/");
  }

  /* ===== UI ===== */

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.back} onPress={() => router.replace("/")}>
        <Ionicons name="arrow-back" size={24} />
        <Text style={styles.backText}>Voltar</Text>
      </Pressable>

      <Text style={styles.nome}>{ferramenta.nome}</Text>
      <Text>Disponível: {disponivel}</Text>
      <Text>Em uso: {ferramenta.quantidadeEmUso}</Text>
      <Text>Manutenção: {ferramenta.quantidadeManutencao}</Text>

      {/* MODAL USO */}
      <Modal visible={modalUso} transparent animationType="fade">
        <View style={styles.modal}>
          <View style={styles.box}>
            <Text>Quem vai usar?</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
            />
            <Pressable style={styles.btn} onPress={confirmarUso}>
              <Text style={styles.btnText}>Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* MODAL MANUTENÇÃO */}
      <Modal visible={modalManut} transparent animationType="fade">
        <View style={styles.modal}>
          <View style={styles.box}>
            <Text>Motivo da manutenção</Text>
            <TextInput
              style={styles.input}
              value={motivo}
              onChangeText={setMotivo}
            />
            <Pressable style={styles.btn} onPress={confirmarManutencao}>
              <Text style={styles.btnText}>Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  back: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  backText: { marginLeft: 6 },

  nome: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },

  btn: {
    backgroundColor: "#005EB8",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },

  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    width: "85%",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
  },
});

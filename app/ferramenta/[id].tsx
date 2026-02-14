import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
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

type Status = "disponivel" | "emUso" | "manutencao";

type Ferramenta = {
  nome: string;
  tag: string;
  status: Status;
  comQuem?: string;
  motivoManutencao?: string;
};

export default function DetalheFerramenta() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [ferramenta, setFerramenta] = useState<Ferramenta | null>(null);
  const [modalUso, setModalUso] = useState(false);
  const [modalManut, setModalManut] = useState(false);
  const [nome, setNome] = useState("");
  const [motivo, setMotivo] = useState("");

  /* 🔹 CARREGA FERRAMENTA */
  useEffect(() => {
    if (!id) return;

    return onSnapshot(doc(db, "ferramentas", id), (snap) => {
      if (snap.exists()) {
        setFerramenta(snap.data() as Ferramenta);
      }
    });
  }, [id]);

  if (!ferramenta) {
    return (
      <View style={styles.center}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  /* ===== AÇÕES ===== */

  async function enviarParaUso() {
    if (!nome.trim()) {
      Alert.alert("Informe quem vai usar");
      return;
    }

    await updateDoc(doc(db, "ferramentas", id), {
      status: "em-uso",
      comQuem: nome,
      motivoManutencao: "",
    });

    setNome("");
    setModalUso(false);
    router.replace("/");
  }

  async function enviarParaManutencao() {
    if (!motivo.trim()) {
      Alert.alert("Informe o motivo");
      return;
    }

    await updateDoc(doc(db, "ferramentas", id), {
      status: "manutencao",
      motivoManutencao: motivo,
      comQuem: "",
    });

    setMotivo("");
    setModalManut(false);
    router.replace("/");
  }

  async function voltarParaAlmoxarifado() {
    await updateDoc(doc(db, "ferramentas", id), {
      status: "disponivel",
      comQuem: "",
      motivoManutencao: "",
    });

    router.replace("/");
  }

  /* ===== UI ===== */

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} />
        <Text style={styles.backText}>Voltar</Text>
      </Pressable>

      <Text style={styles.nome}>{ferramenta.nome}</Text>
      <Text style={styles.tag}>{ferramenta.tag}</Text>
      <Text>Status: {ferramenta.status}</Text>

      {ferramenta.status === "emUso" && <Text>👤 {ferramenta.comQuem}</Text>}

      {ferramenta.status === "manutencao" && (
        <Text>🛠 {ferramenta.motivoManutencao}</Text>
      )}

      {/* ===== AÇÕES POR STATUS ===== */}

      {ferramenta.status === "disponivel" && (
        <>
          <Pressable style={styles.btn} onPress={() => setModalUso(true)}>
            <Text style={styles.btnText}>Colocar em uso</Text>
          </Pressable>

          <Pressable style={styles.btnRed} onPress={() => setModalManut(true)}>
            <Text style={styles.btnText}>Enviar para manutenção</Text>
          </Pressable>
        </>
      )}

      {ferramenta.status === "emUso" && (
        <>
          <Pressable style={styles.btn} onPress={voltarParaAlmoxarifado}>
            <Text style={styles.btnText}>Voltar ao almoxarifado</Text>
          </Pressable>

          <Pressable style={styles.btnRed} onPress={() => setModalManut(true)}>
            <Text style={styles.btnText}>Enviar para manutenção</Text>
          </Pressable>
        </>
      )}

      {ferramenta.status === "manutencao" && (
        <Pressable style={styles.btn} onPress={voltarParaAlmoxarifado}>
          <Text style={styles.btnText}>Voltar ao almoxarifado</Text>
        </Pressable>
      )}

      {/* ===== MODAIS ===== */}

      <Modal visible={modalUso} transparent>
        <View style={styles.modal}>
          <View style={styles.box}>
            <Text>Quem vai usar?</Text>
            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
            />
            <Pressable style={styles.btn} onPress={enviarParaUso}>
              <Text style={styles.btnText}>Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={modalManut} transparent>
        <View style={styles.modal}>
          <View style={styles.box}>
            <Text>Motivo da manutenção</Text>
            <TextInput
              style={styles.input}
              value={motivo}
              onChangeText={setMotivo}
            />
            <Pressable style={styles.btnRed} onPress={enviarParaManutencao}>
              <Text style={styles.btnText}>Confirmar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: "#f2f2f2",
  },

  back: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  backText: { marginLeft: 6 },

  nome: { fontSize: 22, fontWeight: "bold" },
  tag: { color: "#555", marginBottom: 10 },

  btn: {
    backgroundColor: "#005EB8",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  btnRed: {
    backgroundColor: "#c62828",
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
  box: { backgroundColor: "#fff", padding: 20, borderRadius: 12, width: "85%" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
  },
});

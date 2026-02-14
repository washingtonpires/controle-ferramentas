import { useRouter } from "expo-router";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
} from "firebase/firestore";
import { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

/* 🔐 SENHA DA ÁREA RESTRITA */
const SENHA_ADMIN = "1234"; // <<< TROQUE AQUI

export default function Cadastro() {
  const router = useRouter();

  /* 🔐 CONTROLE DE ACESSO */
  const [senha, setSenha] = useState("");
  const [liberado, setLiberado] = useState(false);

  /* 📦 CADASTRO */
  const [nome, setNome] = useState("");
  const [tag, setTag] = useState("");

  function validarSenha() {
    if (senha !== SENHA_ADMIN) {
      Alert.alert("Senha incorreta");
      return;
    }

    setLiberado(true);
    setSenha("");
  }

  async function cadastrarFerramenta() {
    if (!nome.trim()) {
      Alert.alert("Informe o nome da ferramenta");
      return;
    }

    await addDoc(collection(db, "ferramentas"), {
      nome,
      tag: tag || "",
      status: "disponivel",
      comQuem: "",
      motivoManutencao: "",
    });

    setNome("");
    setTag("");
    Alert.alert("Ferramenta cadastrada");
  }

  async function excluirFerramentas() {
    Alert.alert(
      "ATENÇÃO",
      "Isso irá excluir TODAS as ferramentas cadastradas. Deseja continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            const snap = await getDocs(collection(db, "ferramentas"));

            for (const d of snap.docs) {
              await deleteDoc(doc(db, "ferramentas", d.id));
            }

            Alert.alert("Todas as ferramentas foram excluídas");
          },
        },
      ],
    );
  }

  /* ===== UI ===== */

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Cadastro de Ferramentas</Text>

      {/* 🔐 TELA DE SENHA */}
      {!liberado && (
        <View style={styles.box}>
          <Text style={styles.label}>Senha de acesso</Text>
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />
          <Pressable style={styles.btn} onPress={validarSenha}>
            <Text style


export default function Cadastro() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [tag, setTag] = useState("");

  async function salvar() {
    if (!nome.trim()) {
      Alert.alert("Informe o nome da ferramenta");
      return;
    }

    if (!tag.trim()) {
      Alert.alert("Informe o TAG da ferramenta");
      return;
    }

    await addDoc(collection(db, "ferramentas"), {
      nome: nome.trim(),
      tag: tag.trim(),
      status: "disponivel",
      comQuem: "",
      motivoManutencao: "",
      createdAt: new Date(),
    });

    Alert.alert("Sucesso", "Ferramenta cadastrada!");
    setNome("");
    setTag("");
    router.replace("/disponiveis");
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>➕ Cadastro de ferramenta</Text>

      <Text>Nome da ferramenta</Text>
      <TextInput
        style={styles.input}
        value={nome}
        onChangeText={setNome}
        placeholder="Ex: Furadeira"
      />

      <Text>TAG (identificação)</Text>
      <TextInput
        style={styles.input}
        value={tag}
        onChangeText={setTag}
        placeholder="Ex: BH-FUR-001"
        autoCapitalize="characters"
      />

      <Pressable style={styles.btn} onPress={salvar}>
        <Text style={styles.btnText}>Salvar</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },

  btn: {
    backgroundColor: "#005EB8",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
});

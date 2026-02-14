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
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

const SENHA_ADMIN = "1234";

export default function Cadastro() {
  const [senha, setSenha] = useState("");
  const [liberado, setLiberado] = useState(false);
  const [mostrarLista, setMostrarLista] = useState(false);

  const [nome, setNome] = useState("");
  const [tag, setTag] = useState("");
  const [ferramentas, setFerramentas] = useState<any[]>([]);

  function validarSenha() {
    if (senha !== SENHA_ADMIN) {
      Alert.alert("Senha incorreta");
      return;
    }

    setLiberado(true);
    setSenha("");
  }

  async function carregarFerramentas() {
    const snap = await getDocs(collection(db, "ferramentas"));
    const lista = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setFerramentas(lista);
  }

  async function salvar() {
    if (!nome.trim() || !tag.trim()) {
      Alert.alert("Preencha todos os campos");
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

    setNome("");
    setTag("");
    Alert.alert("Ferramenta cadastrada");
  }

  function excluirFerramenta(id: string) {
    Alert.alert("Excluir", "Deseja realmente excluir esta ferramenta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "ferramentas", id));
          carregarFerramentas();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>🔐 Área Administrativa</Text>

        {!liberado && (
          <>
            <Text>Digite a senha</Text>
            <TextInput
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              placeholder="Senha"
            />
            <Pressable style={styles.btn} onPress={validarSenha}>
              <Text style={styles.btnText}>Entrar</Text>
            </Pressable>
          </>
        )}

        {liberado && (
          <>
            <Text style={styles.subtitle}>➕ Cadastro</Text>

            <TextInput
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholder="Nome da ferramenta"
            />

            <TextInput
              style={styles.input}
              value={tag}
              onChangeText={setTag}
              placeholder="TAG"
              autoCapitalize="characters"
            />

            <Pressable style={styles.btn} onPress={salvar}>
              <Text style={styles.btnText}>Salvar</Text>
            </Pressable>

            <Pressable
              style={styles.btnSecondary}
              onPress={() => {
                setMostrarLista(!mostrarLista);
                if (!mostrarLista) carregarFerramentas();
              }}
            >
              <Text style={styles.btnText}>🔧 Gerenciar Ferramentas</Text>
            </Pressable>

            {mostrarLista &&
              ferramentas.map((item) => (
                <View key={item.id} style={styles.item}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nome}>{item.nome}</Text>
                    <Text>{item.tag}</Text>
                  </View>

                  <Pressable
                    style={styles.btnDelete}
                    onPress={() => excluirFerramenta(item.id)}
                  >
                    <Text style={styles.btnText}>Excluir</Text>
                  </Pressable>
                </View>
              ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  subtitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  btn: {
    backgroundColor: "#005EB8",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  btnSecondary: {
    backgroundColor: "#444",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  btnDelete: {
    backgroundColor: "#d32f2f",
    padding: 8,
    borderRadius: 6,
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    marginBottom: 8,
  },
  nome: { fontWeight: "bold" },
});

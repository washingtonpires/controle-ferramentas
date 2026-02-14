import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

const SENHA_ADMIN = "1500";
const TEMPO_BLOQUEIO = 60000; // 60 segundos

type Ferramenta = {
  id: string;
  nome: string;
  status?: "disponivel" | "em uso" | "manutencao";
};

export default function CadastroFerramenta() {
  const [senha, setSenha] = useState("");
  const [liberado, setLiberado] = useState(false);

  const [nome, setNome] = useState("");
  const [quantidade, setQuantidade] = useState("");

  const [modalExcluir, setModalExcluir] = useState(false);
  const [ferramentas, setFerramentas] = useState<Ferramenta[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // 🔒 AUTO BLOQUEIO
  function resetTimer() {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setLiberado(false);
      setSenha("");
      Alert.alert("Sessão expirada", "Informe a senha novamente");
    }, TEMPO_BLOQUEIO);
  }

  // 🔑 VALIDAR SENHA
  function validarSenha() {
    if (senha !== SENHA_ADMIN) {
      Alert.alert("Senha incorreta");
      return;
    }
    setLiberado(true);
    resetTimer();
  }

  // 📡 BUSCAR FERRAMENTAS PARA EXCLUSÃO
  useEffect(() => {
    if (!liberado) return;

    const unsub = onSnapshot(collection(db, "ferramentas"), (snap) => {
      const lista = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      setFerramentas(lista);
    });

    return unsub;
  }, [liberado]);

  // 💾 SALVAR
  async function salvar() {
    resetTimer();

    if (!nome || !quantidade) {
      Alert.alert("Preencha todos os campos");
      return;
    }

    await addDoc(collection(db, "ferramentas"), {
      nome,
      quantidade: Number(quantidade),
      quantidadeEmUso: 0,
      quantidadeManutencao: 0,
      status: "disponivel",
      criadoEm: serverTimestamp(),
    });

    setNome("");
    setQuantidade("");
    Alert.alert("Sucesso", "Ferramenta cadastrada");
  }

  // ❌ EXCLUIR
  function confirmarExcluir(item: Ferramenta) {
    resetTimer();

    Alert.alert("Excluir ferramenta", `Deseja excluir "${item.nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteDoc(doc(db, "ferramentas", item.id));
          Alert.alert("Excluída com sucesso");
        },
      },
    ]);
  }

  // 🔐 TELA DE SENHA
  if (!liberado) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Área restrita</Text>

        <TextInput
          placeholder="Senha do administrador"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          style={styles.input}
        />

        <Pressable style={styles.btn} onPress={validarSenha}>
          <Text style={styles.btnText}>Entrar</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // 🧾 FORMULÁRIO + EXCLUSÃO
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView onTouchStart={resetTimer}>
        <Text style={styles.title}>Cadastrar ferramenta</Text>

        <TextInput
          placeholder="Nome da ferramenta"
          value={nome}
          onChangeText={setNome}
          style={styles.input}
        />

        <TextInput
          placeholder="Quantidade"
          keyboardType="numeric"
          value={quantidade}
          onChangeText={setQuantidade}
          style={styles.input}
        />

        <Pressable style={styles.btn} onPress={salvar}>
          <Text style={styles.btnText}>Salvar</Text>
        </Pressable>

        {/* 🔴 EXCLUIR */}
        <Pressable
          style={styles.btnDanger}
          onPress={() => setModalExcluir(true)}
        >
          <Text style={styles.btnDangerText}>Excluir ferramenta</Text>
        </Pressable>
      </ScrollView>

      {/* 📋 MODAL EXCLUSÃO */}
      <Modal visible={modalExcluir} animationType="slide">
        <SafeAreaView style={styles.container}>
          <Text style={styles.title}>Excluir ferramenta</Text>

          <ScrollView>
            {["disponivel", "em uso", "manutencao"].map((status) => (
              <View key={status}>
                <Text style={styles.section}>
                  {status === "disponivel" && "🟢 Disponíveis"}
                  {status === "em uso" && "🟡 Em uso"}
                  {status === "manutencao" && "🔴 Manutenção"}
                </Text>

                {ferramentas
                  .filter((f) => f.status === status)
                  .map((item) => (
                    <Pressable
                      key={item.id}
                      style={styles.card}
                      onPress={() => confirmarExcluir(item)}
                    >
                      <Text style={styles.nome}>{item.nome}</Text>
                    </Pressable>
                  ))}
              </View>
            ))}
          </ScrollView>

          <Pressable style={styles.btn} onPress={() => setModalExcluir(false)}>
            <Text style={styles.btnText}>Fechar</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  section: { fontSize: 18, fontWeight: "600", marginTop: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#005EB8",
    padding: 14,
    borderRadius: 8,
    marginBottom: 10,
  },
  btnText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  btnDanger: {
    backgroundColor: "#b71c1c",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
  },
  btnDangerText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  nome: { fontSize: 16, fontWeight: "bold" },
});

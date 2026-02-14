import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { db } from "../../src/services/firebase";

type Status = "disponivel" | "em-uso" | "manutencao";

type Ferramenta = {
  status: Status;
};

export default function Home() {
  const router = useRouter();

  const [disponiveis, setDisponiveis] = useState(0);
  const [emUso, setEmUso] = useState(0);
  const [manutencao, setManutencao] = useState(0);

  /* 🔥 CONTAGEM EM TEMPO REAL */
  useEffect(() => {
    return onSnapshot(collection(db, "ferramentas"), (snap) => {
      let d = 0;
      let u = 0;
      let m = 0;

      snap.docs.forEach((doc) => {
        const f = doc.data() as Ferramenta;

        if (f.status === "disponivel") d++;
        if (f.status === "em-uso") u++;
        if (f.status === "manutencao") m++;
      });

      setDisponiveis(d);
      setEmUso(u);
      setManutencao(m);
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <Text style={styles.title}>Controle de Ferramentas</Text>
        <Text style={styles.subtitle}>Filial BH</Text>

        <Image
          source={require("../../assets/images/atlas-copco.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* ===== DISPONÍVEIS ===== */}
      <Pressable
        style={[styles.card, styles.green]}
        onPress={() => router.push("/disponiveis")}
      >
        <MaterialIcons name="check-circle" size={34} color="#2ecc71" />
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>Disponíveis</Text>
          <Text style={styles.cardNumber}>{disponiveis}</Text>
        </View>
      </Pressable>

      {/* ===== EM USO ===== */}
      <Pressable
        style={[styles.card, styles.yellow]}
        onPress={() => router.push("/em-uso")}
      >
        <MaterialIcons name="build" size={34} color="#f1c40f" />
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>Em uso</Text>
          <Text style={styles.cardNumber}>{emUso}</Text>
        </View>
      </Pressable>

      {/* ===== MANUTENÇÃO ===== */}
      <Pressable
        style={[styles.card, styles.red]}
        onPress={() => router.push("/manutencao")}
      >
        <MaterialIcons name="warning" size={34} color="#e74c3c" />
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>Manutenção</Text>
          <Text style={styles.cardNumber}>{manutencao}</Text>
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

/* ===== STYLES ===== */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: "#F4F6F8",
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#005EB8",
  },

  subtitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 24,
    color: "#005EB8",
  },

  logo: {
    width: 300,
    height: 180,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 22,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },

  cardInfo: {
    marginLeft: 16,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  cardNumber: {
    fontSize: 26,
    fontWeight: "bold",
  },

  green: {
    borderLeftWidth: 6,
    borderLeftColor: "#2ecc71",
  },

  yellow: {
    borderLeftWidth: 6,
    borderLeftColor: "#f1c40f",
  },

  red: {
    borderLeftWidth: 6,
    borderLeftColor: "#e74c3c",
  },
});

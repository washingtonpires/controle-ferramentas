import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBgawBi-pG8kc9cevN6rUa3NZ8RyAaJSlM",
  authDomain: "controle-ferramentas-6f905.firebaseapp.com",
  projectId: "controle-ferramentas-6f905",
  storageBucket: "controle-ferramentas-6f905.firebasestorage.app",
  messagingSenderId: "437737312637",
  appId: "1:437737312637:web:13e51da362d830607f7c14",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

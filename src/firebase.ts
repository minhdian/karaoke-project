// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBTC1akJ3JJKyCDCozr_FjzXZBPSgEv7Z4",
  authDomain: "karaoke-realtime-db.firebaseapp.com",
  databaseURL:
    "https://karaoke-realtime-db-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "karaoke-realtime-db",
  storageBucket: "karaoke-realtime-db.firebasestorage.app",
  messagingSenderId: "4165967206",
  appId: "1:4165967206:web:f6cb8c4867eb43cf5e7ca7",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);

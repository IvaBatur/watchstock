import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCk6cdYsFpV3pxuIyH5Y2m9K_HqdJqi0M8",
  authDomain: "watchstock-16c4f.firebaseapp.com",
  projectId: "watchstock-16c4f",
  storageBucket: "watchstock-16c4f.firebasestorage.app",
  messagingSenderId: "406176052718",
  appId: "1:406176052718:web:8aa920e7aa166ea2cacaff"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app); 
const db = getFirestore(app); 

export { auth, db };
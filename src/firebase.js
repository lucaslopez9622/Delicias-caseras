import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

    const firebaseConfig = {
    apiKey: "AIzaSyCjDikOXQIPFNnz_aW3CH5pcky8kqVd6jE",
    authDomain: "deliciascaseras-839cc.firebaseapp.com",
    projectId: "deliciascaseras-839cc",
    storageBucket: "deliciascaseras-839cc.firebasestorage.app",
    messagingSenderId: "221594412164",
    appId: "1:221594412164:web:5c7e45bb726678192a0ed1"
    };


    const app = initializeApp(firebaseConfig);

    export const firestore = getFirestore(app);
    export const storage = getStorage(app);
    export const auth = getAuth(app);
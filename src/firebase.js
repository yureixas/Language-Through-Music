import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO 1a: import getFirestore from "firebase/firestore"
import { getFirestore } from "firebase/firestore";
import { firebaseConfig } from "./firebaseConfig";

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get and export a reference to the Firebase Authentication service
export const auth = getAuth(app);
export const db = getFirestore(app);


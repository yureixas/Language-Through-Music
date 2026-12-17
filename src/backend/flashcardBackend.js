import { collection, addDoc, getDoc, getDocs, doc, updateDoc, deleteDoc, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

export async function saveFlashcardSet(userId, data) {
  const clean = JSON.parse(JSON.stringify(data));
  const ref = await addDoc(collection(db, "flashcardSets"), {
    ...clean,
    userId
  });
  return ref.id;
}

export async function getFlashcardSet(setId) {
  const snap = await getDoc(doc(db, "flashcardSets", setId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getUserSets(userId) {
  const q = query(collection(db, "flashcardSets"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateFlashcards(setId, flashcards) {
  await updateDoc(doc(db, "flashcardSets", setId), {
    flashcards: JSON.parse(JSON.stringify(flashcards)),
  });
}

export async function deleteFlashcardSet(setId) {
  await deleteDoc(doc(db, "flashcardSets", setId));
}



export function useAuthUser() {
  const [user, setUser] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
}

export function useFlashcardSet(setId) {
  const user = useAuthUser();
  const [set, setSet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user === undefined) return;
    if (user === null) { setLoading(false); return; }

    let cancelled = false;
    setLoading(true);
    getFlashcardSet(setId)
      .then((data) => { if (!cancelled) setSet(data); })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [setId, user]);

  return { set, setSet, loading, error };
}

async function handleSearch(e) {
  e.preventDefault();
  setError("");

  try {
    const result = await createFlashcards(songTitle, artist, sourceLanguage, targetLanguage);
    console.log("2. got result", result);


    const setId = await saveFlashcardSet(user.uid, {
      song: result.song,
      flashcards: result.flashcards,
      originalLyrics: result.originalLyrics,
      translatedLyrics: result.translatedLyrics,
      sourceLanguage,
      targetLanguage,
    });

    navigate(`/flashcard-set/${setId}`);
  } catch (err) {
    setError(err.message);
  }
}
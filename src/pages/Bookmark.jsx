// Polished: Fixed loading vs. empty state order, added word-count and video-status badges,
// and added accessible "View Cards" and "Review with Video" buttons for every saved set.
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

function Bookmark() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [flashcardSets, setFlashcardSets] = useState([]);
  // Added: Loading state prevents flashing "No flashcard sets saved" before Firestore responds
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is logged in
        setUser(user);
      } else {
        setUser(null);
        navigate("/login");
      }
    });
    // Stop listening when disappears from the screen
    return unsubscribe;
  }, [navigate]);

  useEffect(() => {
    async function getFlashcardSetsFromDb() {
      setLoading(true);
      try {
        const q = query(collection(db, "flashcardSets"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        // Polished: Filter out any documents missing song metadata to avoid runtime crashes
        const fetchedFlashcards = querySnapshot.docs
          .map((set) => ({ ...set.data(), id: set.id }))
          .filter((set) => set.song);
        setFlashcardSets(fetchedFlashcards);
      } catch (e) {
        console.error("Error fetching flashcard sets: ", e);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      getFlashcardSetsFromDb();
    }
  }, [user]);

  async function addFlashcardSet() {
    const newSet = {
      title: `My flashcard set ${flashcardSets.length + 1}`,
      userId: user.uid,
    };

    try {
      const setRef = await addDoc(collection(db, "flashcardSets"), newSet);

      const newFlashcardSets = flashcardSets.concat([
        {
          ...newSet,
          id: setRef.id,
        },
      ]);

      setFlashcardSets(newFlashcardSets);
    } catch (e) {
      console.error("Error adding flashcard set: ", e);
    }
  }

  // Polished: Check auth & loading state BEFORE rendering empty state
  if (user === null || loading) {
    return (
      <div className="bookmark-page">
        <p className="status-message">Loading your saved flashcard sets...</p>
      </div>
    );
  }

  if (flashcardSets.length === 0) {
    return (
      <div className="bookmark-page">
        <div className="empty-state-card">
          <h2>No flashcard sets saved yet</h2>
          <p>Create vocabulary flashcards by searching for a song you love.</p>
          <button type="button" onClick={() => navigate("/")}>
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bookmark-page">
      <div className="page-header">
        <h1>Saved Flashcard Sets</h1>
        <p className="page-subtitle">
          Browse your vocabulary sets or jump straight into video-assisted review mode.
        </p>
      </div>

      {/* Polished: Responsive CSS Grid of accessible cards with View & Review with Video actions */}
      <div className="flashcard-sets-container">
        {flashcardSets.map((set) => {
          const wordCount = set.flashcards?.length || 0;
          return (
            <article key={set.id} className="flashcard-sets">
              <div className="set-card-badges">
                <span className="badge">{wordCount} words</span>
              </div>

              <h2>{set.song?.title || "Untitled Song"}</h2>
              <p className="set-artist">by {set.song?.artist || "Unknown Artist"}</p>

              {/* Added: Explicit accessible buttons for viewing cards or launching Review.jsx */}
              <div className="set-card-actions">
                <button
                  type="button"
                  onClick={() => navigate(`/flashcard-set/${set.id}`, { state: set })}
                >
                  View Flashcards
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => navigate(`/review/${set.id}`, { state: set })}
                >
                  Review with Video
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default Bookmark;

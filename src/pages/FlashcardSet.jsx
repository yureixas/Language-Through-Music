// Polished: Added "Review with Video" button, keyboard-accessible flashcard tiles,
// responsive header layout, and clearer loading/empty states.
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

function FlashcardSet() {
  const { setId } = useParams();
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [set, setSet] = useState(location.state?.flashcards ? location.state : null);
  const [isSaved, setIsSaved] = useState(location.state?.isSaved ?? false);
  // Added: Error state for saveSet error handling
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is logged in
        setUser(user);
        setIsSaved(true);
      } else {
        setUser(null);
        navigate("/login");
      }
    });
    // Stop listening when disappears from the screen
    return unsubscribe;
  }, [navigate]);

  useEffect(() => {
    async function load() {
      const snap = await getDoc(doc(db, "flashcardSets", setId));
      if (snap.exists()) {
        // Saved set
        setSet(snap.data());
      } else {
        navigate("/search");
      }
    }
    if (user) {
      load();
    }
  }, [setId, user, navigate]);

  async function saveSet() {
    try {
      const ref = doc(db, "flashcardSets", setId);

      await setDoc(ref, {
        ...set,
        userId: user.uid,
      });

      // Polished: Fixed route path from "/bookmarks" to "/bookmark" to match App.jsx
      navigate("/bookmark");
    } catch (err) {
      console.error(err);
      setError("Couldn't save this set. Try again.");
    }
  }

  if (!user || !set) {
    return (
      <div className="flashcard-set-page">
        <p className="status-message">Loading flashcard set...</p>
      </div>
    );
  }

  const song = set.song;
  const flashcards = set.flashcards || [];

  if (!song) {
    return (
      <div className="flashcard-set-page">
        <div className="empty-state-card">
          <h2>No song found</h2>
          <button type="button" onClick={() => navigate("/")}>
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flashcard-set-page">
      {/* Polished: Responsive song header with word count badge and direct Review with Video CTA */}
      <div className="song-info-nav">
        <div className="song-info">
          <span className="badge">{flashcards.length} vocabulary words</span>
          <h1>{song.title}</h1>
          <p className="song-artist">by {song.artist}</p>
        </div>

        {/* Added: Action buttons so users can jump right into Review.jsx with video or go back */}
        <div className="song-info-actions">
          <button
            type="button"
            onClick={() => navigate(`/review/${setId}`, { state: { ...set, isSaved } })}
          >
            Review with Video
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/bookmark")}
          >
            My Bookmarks
          </button>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {/* Polished: Flashcards rendered as keyboard-accessible interactive buttons in a responsive CSS grid */}
      <div className="flashcard-grid">
        {flashcards.map((card, index) => (
          <button
            type="button"
            className="flashcard"
            key={card.word}
            onClick={() =>
              navigate(`/flashcard-set/${setId}/cards/${index}`, {
                state: { ...set, isSaved },
              })
            }
          >
            <span className="flashcard-index">#{index + 1}</span>
            <h2>{card.word}</h2>
            <p className="flashcard-reveal">Click to view card</p>
          </button>
        ))}
      </div>

      <div className="songbtnContainer">
        <button
          type="button"
          className="anotherSongBtn btn-secondary"
          onClick={() => navigate("/")}
        >
          Search Another Song
        </button>
      </div>
    </div>
  );
}

export default FlashcardSet;

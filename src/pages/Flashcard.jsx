// Polished: Added Firestore fallback for direct URL loads/refreshes, keyboard accessibility
// on the interactive flashcard, Back to Set / Review with Video actions, and responsive layout.
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

function Flashcard() {
  const { setId, cardId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [showLyric, setShowLyric] = useState(false);
  const [user, setUser] = useState(null);

  const [set, setSet] = useState(location.state?.flashcards ? location.state : null);
  const [isSaved, setIsSaved] = useState(location.state?.isSaved ?? false);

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

  // Added: Fetch flashcard set from Firestore if user refreshes or opens this URL directly
  useEffect(() => {
    async function loadSetIfNeeded() {
      if (!user || set) return;
      try {
        const snap = await getDoc(doc(db, "flashcardSets", setId));
        if (snap.exists()) {
          setSet(snap.data());
          setIsSaved(true);
        } else {
          navigate("/search");
        }
      } catch (err) {
        console.error("Error loading flashcard set:", err);
      }
    }
    loadSetIfNeeded();
  }, [user, set, setId, navigate]);

  if (!user || !set) {
    return (
      <div className="flashcard-page">
        <p className="status-message">Loading flashcard...</p>
      </div>
    );
  }

  const { song, flashcards, sourceLanguage } = set;
  const cardIndex = Number(cardId);
  const card = flashcards[cardIndex];

  const languageName = sourceLanguage
    ? new Intl.DisplayNames(["en"], { type: "language" }).of(sourceLanguage)
    : "";

  function goToCard(index) {
    if (index < 0 || index >= flashcards.length) return;

    setShowLyric(false);
    navigate(`/flashcard-set/${setId}/cards/${index}`, {
      state: { ...set, isSaved },
    });
  }

  async function removeCard() {
    const updatedFlashcards = flashcards.filter((_, index) => index !== cardIndex);

    try {
      const flashcardRef = doc(db, "flashcardSets", setId);

      await updateDoc(flashcardRef, { flashcards: updatedFlashcards });

      navigate(`/flashcard-set/${setId}`, {
        state: { ...set, flashcards: updatedFlashcards, isSaved: false },
      });
    } catch (e) {
      console.error("Error deleting flashcard:", e);
    }
  }

  if (!card || !song) {
    return (
      <div className="flashcard-page">
        <div className="empty-state-card">
          <h2>Flashcard not found</h2>
          <button type="button" onClick={() => navigate("/")}>
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flashcard-page">
      {/* Polished: Header with quick navigation back to the full set or into Review with Video */}
      <div className="flashcard-page-header">
        <div className="flashcard-top-nav">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => navigate(`/flashcard-set/${setId}`, { state: { ...set, isSaved } })}
          >
            ← Back to Set
          </button>
          <button
            type="button"
            className="btn-sm"
            onClick={() => navigate(`/review/${setId}`, { state: { ...set, isSaved } })}
          >
            Review with Video
          </button>
        </div>

        <div className="flashcard-song-info">
          {languageName && <span className="badge">{languageName}</span>}
          <h2>{song.title}</h2>
          <p className="song-artist">by {song.artist}</p>
        </div>
      </div>

      <div className="flashcard-pagination">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => goToCard(cardIndex - 1)}
          disabled={cardIndex === 0}
          aria-label="Previous card"
        >
          ← Previous
        </button>
        <div className="flashcard-counter">
          <strong>
            {cardIndex + 1} / {flashcards.length}
          </strong>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => goToCard(cardIndex + 1)}
          disabled={cardIndex === flashcards.length - 1}
          aria-label="Next card"
        >
          Next →
        </button>
      </div>

      {/* Polished: Keyboard-accessible clickable flashcard with ARIA attributes */}
      <div
        className="individual-flashcard"
        role="button"
        tabIndex={0}
        aria-expanded={showLyric}
        aria-label={`Flashcard for ${card.word}. ${
          showLyric ? "Press to hide lyric context." : "Press to reveal lyric context."
        }`}
        onClick={() => setShowLyric(!showLyric)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setShowLyric((prev) => !prev);
          }
        }}
      >
        <h1 className="individual-flashcard-word">{card.word}</h1>
        {card.translation?.length > 0 ? (
          <div className="individual-flashcard-body">
            {card.translation.map((entry, index) => (
              <div key={index} className="definition-block">
                <h3 className="flashcard-part-of-speech">{entry.partOfSpeech}</h3>

                <ol className="individual-flashcard-definitions">
                  {entry.definitions.map((definition, i) => (
                    <li key={i}>
                      <span dangerouslySetInnerHTML={{ __html: definition }} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        ) : (
          <div className="individual-flashcard-body">
            {/* Polished: Removed duplicate word heading when no definition is found */}
            <p>No definition found.</p>
          </div>
        )}

        {showLyric ? (
          <div className="flashcard-lyric">
            <strong>Lyric context:</strong>
            <p dangerouslySetInnerHTML={{ __html: card.lyric || "" }} />
            {card.lyricTranslation && (
              <p className="flashcard-lyric-translation">“{card.lyricTranslation}”</p>
            )}
          </div>
        ) : (
          <p className="flashcard-tap-lyric">Tap or press Space to view lyric context</p>
        )}
      </div>

      <div className="flashcard-actions">
        <button type="button" className="btn-danger-outline" onClick={() => removeCard()}>
          Delete Flashcard
        </button>
      </div>
    </div>
  );
}

export default Flashcard;

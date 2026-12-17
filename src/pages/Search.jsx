// Polished: Grouped form inputs into responsive .form-field blocks, added placeholders
// and ARIA live/alert regions so the search form feels clean and accessible on all devices.
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createFlashcards } from "../backend/songBackend";
import { setDoc, getDoc, doc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

function Search() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [songTitle, setSongTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("es");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [error, setError] = useState("");
  const [search, setSearch] = useState(false);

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

  if (user === null) {
    return (
      <div className="search-page">
        <p className="status-message">Checking you're logged in...</p>
      </div>
    );
  }

  async function handleSearch(e) {
    e.preventDefault();

    if (search) return;

    setError("");
    setSearch(true);

    try {
      const result = await createFlashcards(songTitle, artist, sourceLanguage, targetLanguage);

      const setId = `${result.song.id}_${targetLanguage}`;
      const ref = doc(db, "flashcardSets", setId);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        await setDoc(ref, {
          userId: user.uid,
          song: result.song,
          flashcards: result.flashcards,
          originalLyrics: result.originalLyrics,
          translatedLyrics: result.translatedLyrics,
          sourceLanguage,
          targetLanguage,
        });
      }

      navigate(`/flashcard-set/${setId}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSearch(false);
    }
  }

  return (
    <div className="search-page">
      <div className="search-title">
        <h1>Language Through Music</h1>
        <p className="page-subtitle">
          Generate vocabulary flashcards by entering a song and learn new words in context.
        </p>
      </div>

      {/* Polished: Structured fields + two-column language row on larger screens */}
      <form className="search-form" onSubmit={handleSearch}>
        <div className="form-field">
          <label htmlFor="song_title">Song Title</label>
          <input
            type="text"
            className="form-control"
            name="song_title"
            id="song_title"
            placeholder="e.g., Despacito"
            value={songTitle}
            onChange={(e) => setSongTitle(e.target.value)}
            required
            disabled={search}
          />
        </div>

        <div className="form-field">
          <label htmlFor="artist">
            Artist Name <span className="label-optional">(Optional)</span>
          </label>
          <input
            type="text"
            className="form-control"
            name="artist"
            id="artist"
            placeholder="e.g., Luis Fonsi"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            disabled={search}
          />
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="source_language">Original Language</label>
            <select
              className="form-control"
              name="source_language"
              id="source_language"
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
              required
              disabled={search}
            >
              <option value="es">Spanish</option>
              <option value="en">English</option>
              <option value="fr">French</option>
              <option value="it">Italian</option>
              <option value="de">German</option>
              <option value="pt">Portuguese</option>
              <option value="ru">Russian</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="target_language">Translate To</label>
            <select
              className="form-control"
              name="target_language"
              id="target_language"
              value={targetLanguage}
              onChange={(e) => setTargetLanguage("en")}
              disabled={search}
            >
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <p className="form-footnote">
          *Only these language options are available right now — more may be added in the future.
        </p>

        <button type="submit" disabled={search}>
          {search ? "Generating Flashcards..." : "Generate Flashcards"}
        </button>

        {search && (
          <p className="search" role="status" aria-live="polite">
            Searching lyrics and creating vocabulary flashcards... Please hold on.
          </p>
        )}

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}

export default Search;









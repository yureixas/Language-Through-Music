// ============================================================================
// Added/Polished: Review.jsx — Video & Audio Assisted Flashcard Review
// Automatically loads a playable music video (or audio preview fallback) for
// the LRCLIB song using the free iTunes Search API—no manual link input or
// search bar required—and pairs it with interactive flashcards and follow-along
// LRCLIB lyrics so users can learn vocabulary while watching/listening.
// ============================================================================

import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../firebase";
import {
  buildYouTubeSearchUrl,
  fetchSongMedia,
  fetchSyncedLyricsById,
  parseSyncedLyrics,
  stripWordPunctuation,
} from "../backend/songBackend";

function Review() {
  const { setId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Auth and data loading states
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedSets, setSavedSets] = useState([]);
  const [setData, setSetData] = useState(location.state?.flashcards ? location.state : null);

  // Added: Automatic music video / audio preview lookup state (replaces manual URL input)
  const [songMedia, setSongMedia] = useState(null);
  const [mediaLoading, setMediaLoading] = useState(false);

  // Interactive flashcard review states
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [learnedWords, setLearnedWords] = useState(new Set());
  const [filterMode, setFilterMode] = useState("all"); // "all" | "practice"
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState([]);

  // Follow-along companion panel state ("lyrics" | "words")
  const [companionTab, setCompanionTab] = useState("lyrics");
  const [syncedLyricsText, setSyncedLyricsText] = useState("");

  // Added: Check Firebase authentication state before showing review pages
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        setUser(null);
        navigate("/login");
      }
    });

    return unsubscribe;
  }, [navigate]);

  // Added: Load either all saved sets (when visiting /review) or a specific set (/review/:setId)
  useEffect(() => {
    if (!user) return;

    // Reset per-set session state when switching sets
    setCurrentIndex(0);
    setIsFlipped(false);
    setLearnedWords(new Set());
    setFilterMode("all");
    setIsShuffled(false);
    setShuffledOrder([]);
    setSyncedLyricsText("");
    setSongMedia(null);

    async function loadData() {
      setLoading(true);
      try {
        if (!setId) {
          // Set selector mode: fetch all flashcard sets saved by the current user
          const q = query(collection(db, "flashcardSets"), where("userId", "==", user.uid));
          const snapshot = await getDocs(q);
          const sets = snapshot.docs
            .map((docSnap) => ({ ...docSnap.data(), id: docSnap.id }))
            .filter((item) => item.song);
          setSavedSets(sets);
          setSetData(null);
        } else {
          // Single-set review mode: fetch the saved set from Firestore
          const snap = await getDoc(doc(db, "flashcardSets", setId));
          if (snap.exists()) {
            const data = snap.data();
            setSetData(data);
            setSyncedLyricsText(data.song?.syncedLyrics || "");
          } else {
            navigate("/review");
          }
        }
      } catch (err) {
        console.error("Error loading review data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [user, setId, navigate]);

  // Added: Automatically fetch playable music video (or audio preview fallback)
  // for the current LRCLIB song whenever setData loads.
  useEffect(() => {
    let cancelled = false;

    async function loadMedia() {
      if (!setData?.song?.title) return;
      setMediaLoading(true);
      const media = await fetchSongMedia(setData.song.title, setData.song.artist);
      if (!cancelled) {
        setSongMedia(media);
        setMediaLoading(false);
      }
    }

    loadMedia();
    return () => {
      cancelled = true;
    };
  }, [setData?.song?.title, setData?.song?.artist]);

  // Added: If a previously saved set doesn't have LRCLIB syncedLyrics stored yet,
  // fetch them on demand using the LRCLIB song ID so timestamps can be shown.
  useEffect(() => {
    let cancelled = false;

    async function loadSyncedLyrics() {
      if (!setData?.song?.id || setData.song?.syncedLyrics) return;
      const fetched = await fetchSyncedLyricsById(setData.song.id);
      if (!cancelled && fetched) {
        setSyncedLyricsText(fetched);
      }
    }

    loadSyncedLyrics();
    return () => {
      cancelled = true;
    };
  }, [setData]);

  const flashcards = setData?.flashcards || [];
  const song = setData?.song;

  // Added: Build a quick lookup map from lowercase vocabulary word -> card index
  // so clicking highlighted words inside the song lyrics jumps straight to that flashcard.
  const wordToCardIndex = useMemo(() => {
    const map = new Map();
    flashcards.forEach((card, index) => {
      map.set(card.word.toLowerCase(), index);
    });
    return map;
  }, [flashcards]);

  // Added: Determine the active ordered list of cards based on shuffle & filter toggles
  const orderedCards = useMemo(() => {
    if (isShuffled && shuffledOrder.length === flashcards.length) {
      return shuffledOrder.map((idx) => flashcards[idx]).filter(Boolean);
    }
    return flashcards;
  }, [flashcards, isShuffled, shuffledOrder]);

  const activeCards = useMemo(() => {
    if (filterMode === "practice") {
      return orderedCards.filter((card) => !learnedWords.has(card.word));
    }
    return orderedCards;
  }, [orderedCards, filterMode, learnedWords]);

  // Keep currentIndex within bounds whenever filterMode or activeCards changes
  const safeIndex = activeCards.length > 0 ? Math.min(currentIndex, activeCards.length - 1) : 0;
  const currentCard = activeCards[safeIndex] || null;

  // Added: Parse LRCLIB syncedLyrics (if available) or fall back to plain originalLyrics lines
  const parsedLyrics = useMemo(() => {
    const synced = parseSyncedLyrics(syncedLyricsText);
    if (synced.length > 0) {
      return synced;
    }

    const plain = setData?.originalLyrics || song?.lyrics || "";
    return plain
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text) => ({ timeLabel: null, seconds: null, text }));
  }, [syncedLyricsText, setData, song]);

  // Added: Keyboard shortcuts for accessible desktop review (Left/Right arrows & Space to flip)
  useEffect(() => {
    if (!setId || !currentCard) return;

    function handleKeyDown(e) {
      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToCard(safeIndex + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToCard(safeIndex - 1);
      } else if (
        (e.key === " " || e.key === "Spacebar") &&
        tag !== "BUTTON" &&
        tag !== "A" &&
        tag !== "VIDEO" &&
        tag !== "AUDIO" &&
        !e.target.closest(".review-flip-card")
      ) {
        // Avoid hijacking Space on focused media players, buttons/links, or double-firing on the flip card
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setId, currentCard, safeIndex, activeCards.length]);

  // Added: Move to a specific card index in the current review deck
  function goToCard(index) {
    if (index < 0 || index >= activeCards.length) return;
    setCurrentIndex(index);
    setIsFlipped(false);
  }

  // Added: Jump directly to a specific vocabulary word (used by clickable lyrics & word pills)
  function jumpToWord(word) {
    const targetLower = word.toLowerCase();
    let targetIdx = activeCards.findIndex((c) => c.word.toLowerCase() === targetLower);

    // If the word is hidden by "Need Practice" filter, switch back to "All Cards" automatically
    if (targetIdx === -1 && filterMode === "practice") {
      setFilterMode("all");
      targetIdx = orderedCards.findIndex((c) => c.word.toLowerCase() === targetLower);
    }

    if (targetIdx !== -1) {
      setCurrentIndex(targetIdx);
      setIsFlipped(true); // Reveal meaning right away when tapped from the lyrics
    }
  }

  // Added: Toggle whether the user has mastered the current vocabulary word
  function toggleLearned(word) {
    setLearnedWords((prev) => {
      const next = new Set(prev);
      if (next.has(word)) {
        next.delete(word);
      } else {
        next.add(word);
      }
      return next;
    });
  }

  // Added: Shuffle or restore the original flashcard order
  function toggleShuffle() {
    if (isShuffled) {
      setIsShuffled(false);
      setCurrentIndex(0);
      setIsFlipped(false);
      return;
    }

    const indices = flashcards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledOrder(indices);
    setIsShuffled(true);
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  // Added: Render a lyric line with any vocabulary words highlighted as clickable buttons
  function renderInteractiveLyricLine(lineText) {
    const tokens = lineText.split(/(\s+)/);
    return tokens.map((token, idx) => {
      if (/^\s+$/.test(token)) return token;
      const clean = stripWordPunctuation(token.toLowerCase());
      if (clean && wordToCardIndex.has(clean)) {
        const isCurrent = currentCard?.word.toLowerCase() === clean;
        return (
          <button
            key={idx}
            type="button"
            className={`lyric-vocab-chip ${isCurrent ? "is-active" : ""}`}
            onClick={() => jumpToWord(clean)}
            title={`Jump to "${clean}" flashcard`}
          >
            {token}
          </button>
        );
      }
      return <span key={idx}>{token}</span>;
    });
  }

  // Loading state while checking auth or fetching Firestore data
  if (!user || loading) {
    return (
      <div className="review-page">
        <p className="status-message">Loading review workspace...</p>
      </div>
    );
  }

  // ============================================================================
  // Mode 1: Set Picker (/review) — user chooses which saved flashcard set to review
  // ============================================================================
  if (!setId) {
    return (
      <div className="review-page">
        <div className="page-header">
          <h1>Review Flashcards with Video</h1>
          <p className="page-subtitle">
            Pick a saved song below to practice its vocabulary flashcards alongside the music video and lyrics.
          </p>
        </div>

        {savedSets.length === 0 ? (
          <div className="empty-state-card">
            <h2>No flashcard sets to review yet</h2>
            <p>Search for a song first to generate vocabulary flashcards, then come back here to review with video.</p>
            <button type="button" onClick={() => navigate("/search")}>
              Search a Song
            </button>
          </div>
        ) : (
          <div className="flashcard-sets-container">
            {savedSets.map((item) => {
              const wordCount = item.flashcards?.length || 0;
              return (
                <article key={item.id} className="flashcard-sets review-picker-card">
                  <div className="set-card-badges">
                    <span className="badge">{wordCount} words</span>
                  </div>
                  <h2>{item.song?.title || "Untitled Song"}</h2>
                  <p className="set-artist">by {item.song?.artist || "Unknown Artist"}</p>
                  <div className="set-card-actions">
                    <button
                      type="button"
                      onClick={() => navigate(`/review/${item.id}`, { state: item })}
                    >
                      Start Review
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => navigate(`/flashcard-set/${item.id}`)}
                    >
                      View Grid
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Guard if song data is missing
  if (!setData || !song) {
    return (
      <div className="review-page">
        <div className="empty-state-card">
          <h2>Flashcard set not found</h2>
          <button type="button" onClick={() => navigate("/review")}>
            Back to Review List
          </button>
        </div>
      </div>
    );
  }

  const youtubeSearchUrl = buildYouTubeSearchUrl(song.title, song.artist);
  const progressPercent =
    flashcards.length > 0 ? Math.round((learnedWords.size / flashcards.length) * 100) : 0;

  // ============================================================================
  // Mode 2: Side-by-side Video + Interactive Flashcard Review (/review/:setId)
  // ============================================================================
  return (
    <div className="review-page review-page--workspace">
      {/* Header bar with song info and quick navigation */}
      <div className="review-header">
        <div className="review-header-info">
          <span className="badge">Review Mode</span>
          <h1>{song.title}</h1>
          <p className="review-artist">
            by {song.artist}
            {song.album ? ` · ${song.album}` : ""}
          </p>
        </div>

        <div className="review-header-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate(`/flashcard-set/${setId}`)}
          >
            Back to Set
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/review")}
          >
            Switch Song
          </button>
        </div>
      </div>

      {/* Responsive two-column layout: Video/Audio + Lyrics on the left, Flashcard Deck on the right */}
      <div className="review-workspace">
        {/* LEFT COLUMN: Automatic Video/Audio Player & Follow-Along Lyrics */}
        <section className="review-media-panel" aria-label="Music video and lyrics">
          <div className="review-card-box">
            <div className="review-section-heading">
              <h2>Watch &amp; Listen</h2>
              <a
                href={youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-text"
              >
                Full video on YouTube ↗
              </a>
            </div>

            {/* Polished: Automatically loads matching music video or audio preview with no manual URL box */}
            {mediaLoading ? (
              <div className="media-loading-box">
                <p className="status-message">Finding video for “{song.title}”...</p>
              </div>
            ) : songMedia?.type === "video" ? (
              <div className="media-player-stack">
                <div className="video-embed-wrapper">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={songMedia.artworkUrl || undefined}
                    src={songMedia.previewUrl}
                    aria-label={`${song.title} by ${song.artist} music video preview`}
                  >
                    Your browser does not support video playback.
                  </video>
                </div>
                <p className="media-caption">
                  Music video preview ·{" "}
                  <a href={youtubeSearchUrl} target="_blank" rel="noopener noreferrer">
                    Open full video on YouTube ↗
                  </a>
                </p>
              </div>
            ) : songMedia?.type === "audio" ? (
              <div className="audio-fallback-card">
                {songMedia.artworkUrl && (
                  <img
                    src={songMedia.artworkUrl}
                    alt={`${song.title} album cover`}
                    className="audio-artwork"
                  />
                )}
                <div className="audio-fallback-details">
                  <span className="badge">Audio Preview</span>
                  <h3>{songMedia.trackName}</h3>
                  <p className="set-artist">{songMedia.artistName}</p>
                  <audio
                    controls
                    preload="metadata"
                    src={songMedia.previewUrl}
                    className="audio-player"
                    aria-label={`${song.title} by ${song.artist} audio preview`}
                  >
                    Your browser does not support audio playback.
                  </audio>
                  <a
                    href={youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="youtube-search-link"
                  >
                    Watch Full Video on YouTube ↗
                  </a>
                </div>
              </div>
            ) : (
              <div className="video-fallback-box">
                <p className="video-helper-note">
                  An inline preview wasn't available for this track, but you can watch the full
                  music video on YouTube while reviewing your flashcards below.
                </p>
                <a
                  href={youtubeSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="youtube-search-link"
                >
                  Watch “{song.title}” on YouTube ↗
                </a>
              </div>
            )}
          </div>

          {/* Added: Companion Lyrics & Word Jumper panel */}
          <div className="review-card-box review-companion-box">
            <div className="companion-tabs" role="tablist" aria-label="Lyrics and word list">
              <button
                type="button"
                role="tab"
                aria-selected={companionTab === "lyrics"}
                className={`tab-btn ${companionTab === "lyrics" ? "is-active" : ""}`}
                onClick={() => setCompanionTab("lyrics")}
              >
                Follow-Along Lyrics
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={companionTab === "words"}
                className={`tab-btn ${companionTab === "words" ? "is-active" : ""}`}
                onClick={() => setCompanionTab("words")}
              >
                All Words ({flashcards.length})
              </button>
            </div>

            {companionTab === "lyrics" ? (
              <div className="lyrics-scroll-panel" role="tabpanel">
                <p className="lyrics-hint">
                  Tap any highlighted vocabulary word in the lyrics to jump directly to its flashcard.
                </p>
                {parsedLyrics.length > 0 ? (
                  <ul className="lyrics-list">
                    {parsedLyrics.map((line, index) => {
                      const translated = setData.translatedLyrics?.[line.text];
                      return (
                        <li key={index} className="lyrics-line-item">
                          <div className="lyrics-original-row">
                            {line.timeLabel && (
                              <span className="lyrics-timestamp" aria-label={`Timestamp ${line.timeLabel}`}>
                                {line.timeLabel}
                              </span>
                            )}
                            <span className="lyrics-original-text">
                              {renderInteractiveLyricLine(line.text)}
                            </span>
                          </div>
                          {translated && (
                            <p className="lyrics-translated-text">{translated}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="status-message">No lyrics available for this set.</p>
                )}
              </div>
            ) : (
              <div className="word-pills-panel" role="tabpanel">
                {flashcards.map((card) => {
                  const isLearned = learnedWords.has(card.word);
                  const isCurrent = currentCard?.word === card.word;
                  return (
                    <button
                      key={card.word}
                      type="button"
                      className={`word-jump-pill ${isCurrent ? "is-current" : ""} ${
                        isLearned ? "is-learned" : ""
                      }`}
                      onClick={() => jumpToWord(card.word)}
                    >
                      {card.word} {isLearned ? "✓" : ""}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Flashcard Review Deck */}
        <section className="review-deck-panel" aria-label="Interactive flashcard deck">
          <div className="review-card-box">
            {/* Progress & Session Controls */}
            <div className="review-progress-header">
              <div>
                <h2>Flashcard Practice</h2>
                <p className="progress-summary">
                  Learned {learnedWords.size} of {flashcards.length} words ({progressPercent}%)
                </p>
              </div>

              <div className="review-toolbar">
                <button
                  type="button"
                  className={`btn-chip ${filterMode === "all" ? "is-active" : ""}`}
                  onClick={() => {
                    setFilterMode("all");
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                >
                  All ({flashcards.length})
                </button>
                <button
                  type="button"
                  className={`btn-chip ${filterMode === "practice" ? "is-active" : ""}`}
                  onClick={() => {
                    setFilterMode("practice");
                    setCurrentIndex(0);
                    setIsFlipped(false);
                  }}
                >
                  Need Practice ({flashcards.length - learnedWords.size})
                </button>
                <button
                  type="button"
                  className={`btn-chip ${isShuffled ? "is-active" : ""}`}
                  onClick={toggleShuffle}
                >
                  {isShuffled ? "Shuffled" : "Shuffle"}
                </button>
              </div>
            </div>

            {/* Visual progress bar */}
            <div
              className="progress-bar-track"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Session mastery progress"
            >
              <div
                className="progress-bar-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {activeCards.length === 0 ? (
              <div className="review-complete-state">
                <h3>All words mastered!</h3>
                <p>You marked every vocabulary word in this song as learned.</p>
                <div className="review-complete-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterMode("all");
                      setCurrentIndex(0);
                      setIsFlipped(false);
                    }}
                  >
                    Review All Words
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setLearnedWords(new Set());
                      setFilterMode("all");
                      setCurrentIndex(0);
                      setIsFlipped(false);
                    }}
                  >
                    Reset Progress
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Card counter */}
                <div className="review-card-counter">
                  <span>
                    Card <strong>{safeIndex + 1}</strong> of <strong>{activeCards.length}</strong>
                  </span>
                  {learnedWords.has(currentCard.word) && (
                    <span className="badge badge--success">Learned ✓</span>
                  )}
                </div>

                {/* Accessible Interactive Flip Card */}
                <div
                  className={`review-flip-card ${isFlipped ? "is-flipped" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  aria-label={`Flashcard for ${currentCard.word}. ${
                    isFlipped ? "Showing definition and lyric. Press to hide." : "Press to reveal definition and lyric."
                  }`}
                  onClick={() => setIsFlipped((prev) => !prev)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setIsFlipped((prev) => !prev);
                    }
                  }}
                >
                  {!isFlipped ? (
                    <div className="review-card-face review-card-front">
                      <span className="card-side-label">Vocabulary Word</span>
                      <h3 className="review-card-word">{currentCard.word}</h3>
                      <p className="card-flip-prompt">
                        Tap card or press Space to reveal meaning &amp; lyric
                      </p>
                    </div>
                  ) : (
                    <div className="review-card-face review-card-back">
                      <span className="card-side-label">Meaning &amp; Lyric Context</span>
                      <h3 className="review-card-word review-card-word--small">
                        {currentCard.word}
                      </h3>

                      <div className="review-definitions-list">
                        {currentCard.translation?.length > 0 ? (
                          currentCard.translation.map((entry, idx) => (
                            <div key={idx} className="review-definition-group">
                              <h4 className="flashcard-part-of-speech">{entry.partOfSpeech}</h4>
                              <ol className="review-definition-items">
                                {entry.definitions.slice(0, 3).map((def, i) => (
                                  <li key={i}>
                                    <span dangerouslySetInnerHTML={{ __html: def }} />
                                  </li>
                                ))}
                              </ol>
                            </div>
                          ))
                        ) : (
                          <p>No definition found.</p>
                        )}
                      </div>

                      {currentCard.lyric && (
                        <div className="review-lyric-box">
                          <strong>In the song:</strong>
                          <p dangerouslySetInnerHTML={{ __html: currentCard.lyric }} />
                          {currentCard.lyricTranslation && (
                            <p className="review-lyric-translation">
                              “{currentCard.lyricTranslation}”
                            </p>
                          )}
                        </div>
                      )}

                      <p className="card-flip-prompt">Tap card to flip back</p>
                    </div>
                  )}
                </div>

                {/* Pagination & Self-Check Mastery Controls */}
                <div className="review-deck-controls">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => goToCard(safeIndex - 1)}
                    disabled={safeIndex === 0}
                    aria-label="Previous flashcard"
                  >
                    ← Previous
                  </button>

                  <button
                    type="button"
                    className={
                      learnedWords.has(currentCard.word) ? "btn-learned" : "btn-primary"
                    }
                    onClick={() => toggleLearned(currentCard.word)}
                  >
                    {learnedWords.has(currentCard.word) ? "Learned ✓" : "Mark as Learned"}
                  </button>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => goToCard(safeIndex + 1)}
                    disabled={safeIndex === activeCards.length - 1}
                    aria-label="Next flashcard"
                  >
                    Next →
                  </button>
                </div>

                <p className="keyboard-shortcut-hint">
                  Keyboard shortcuts: ← / → to switch cards · Space to flip
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Review;

import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {doc, updateDoc} from "firebase/firestore";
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
  }, []);



  if (!set) return <div className="flashcard-page"><p>Loading flashcard...</p></div>;

  const {song, flashcards, sourceLanguage } = set;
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

      await updateDoc( flashcardRef, {flashcards: updatedFlashcards});

      navigate(`/flashcard-set/${setId}`, {state: { ...set, flashcards: updatedFlashcards, isSaved: false },});

    } catch (e) {
      console.error("Error deleting flashcard:", e);
    }

   
  }







  if (!card || !song) {
    return (
      <div className="flashcard-page">
        <h2>Flashcard not found</h2>
        <button onClick={() => navigate("/")}>Back to Search</button>
      </div>
    );
  }

  return (
    <div className="flashcard-page">
      <div className="flashcard-page-header">
        <p className="flashcard-language">
          Language: {languageName}
        </p>

        <div className="flashcard-song-info">
          <h2>Song Title: {song.title}</h2>
          <h2>Artist: {song.artist}</h2>
        </div>
      </div>


        <div className="flashcard-pagination">
        <button
          onClick={() => goToCard(cardIndex - 1)}
          disabled={cardIndex === 0}
          aria-label="Previous card"
        >
          Previous
        </button>
        <div>
        <strong>{cardIndex + 1} out of {flashcards.length}</strong>
        </div>
        <button
          onClick={() => goToCard(cardIndex + 1)}
          disabled={cardIndex === flashcards.length - 1}
          aria-label="Next card"
        >
          Next
        </button>
      </div>
      <div className="individual-flashcard" onClick={() => setShowLyric(!showLyric)} >
        <h1 className="individual-flashcard-word">{card.word} </h1>
        {card.translation?.length > 0 ? ( card.translation.map((entry, index) => (
            <div key={index}>
              <h3 className="flashcard-part-of-speech"> {entry.partOfSpeech} </h3>

              <ol className="individual-flashcard-definitions">
                {entry.definitions.map((definition, i) => (
                  <li key={i}>
                    <span dangerouslySetInnerHTML={{__html: definition,}}/>
                  </li>
                ))}
              </ol>
            </div>
          ))
        ) : (
          <div>
            <h1 className="individual-flashcard-word">{card.word}</h1>
            <p>No definition found.</p>
          </div >
        )}

        {showLyric ? (
          <div className="flashcard-lyric">
            <strong>Lyric context:</strong>
            <p dangerouslySetInnerHTML={{ __html: card.lyric || "" }} />
          </div>
        ) : (
          <p className="flashcard-tap-lyric">
            Tap to view lyric
          </p>
        )}
      </div>

      <div className="flashcard-actions">
        <button onClick={() => removeCard()}> Delete Flashcard</button>
      </div>
    </div>
  );
}

export default Flashcard;

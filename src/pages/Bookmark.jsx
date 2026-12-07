
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

function Bookmark() {
  const location = useLocation();
  const navigate = useNavigate();
  const song = location.state?.song;
  const flashcards = location.state?.flashcards || [];


  const [revealedCards, setRevealedCards] = useState([]);

  function toggleCard(word) {
    setRevealedCards((previous) =>
      previous.includes(word)
        ? previous.filter((item) => item !== word)
        : [...previous, word]
    );
  }


  // Handle users opening Bookmark directly
  if (!song) {
    return (
      <div>
        <h2>No song selected</h2>
        <button onClick={() => navigate("/")}>
          Back to Search
        </button>
      </div>
    );
  }

  return (
    <div className="bookmark-page">
      <h1>{song.track_name}</h1>
      <h3>{song.artist_name}</h3>

      <p>
        {flashcards.length} vocabulary words
      </p>

      <div className="flashcard-grid">
        {flashcards.map((card) => {
          const isRevealed = revealedCards.includes(card.word);

          return (
            <div
              className="flashcard"
              key={card.word}
              onClick={() => toggleCard(card.word)}
            >
              {isRevealed ? (
                <>
                  <h3>{card.word}</h3>

                  {card.definitions?.length > 0 ? (
                    card.definitions.map((entry, index) => (
                      <div key={index}>
                        <i>{entry.partOfSpeech}</i>

                        {entry.definitions.map((definition, i) => (
                          <p key={i}>{definition}</p>
                        ))}
                      </div>
                    ))
                  ) : (
                    <p>No definition found.</p>
                  )}

                  <p>
                    <strong>Lyric context:</strong>
                    <br />
                    {card.context}
                  </p>
                </>
              ) : (
                <>
                  <h2>{card.word}</h2>
                  <p>Click to reveal</p>
                </>
              )}
            </div>
          );
        })}
      </div>

      <button onClick={() => navigate("/")}>
        Search Another Song
      </button>
    </div>
  );
}

export default Bookmark;

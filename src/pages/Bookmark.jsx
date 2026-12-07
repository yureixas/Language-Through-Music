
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
     <div className="song-info-nav">
        <div className="song-info">
        <h1>{song.title}</h1>
        <h3>{song.artist}</h3>
        </div>
     
      <p>{flashcards.length} vocabulary words </p>
      </div>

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

                  {card.translation?.length > 0 ? (
                    card.translation.map((entry, index) => (
                      <div key={index}>
                        <i className="flashcard-title">{entry.partOfSpeech}</i>

                        <div>
                        {entry.definitions.map((definition, i) => (
                          <p className="flashcard-definition" key={i}>
                            {definition}
                          </p>
                        ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No definition found.</p>
                  )}

                  
                    <strong>Lyric context:</strong>
                    <br />
                    <p dangerouslySetInnerHTML={{ __html: card.lyric }} />
                  
                </>
              ) : (
                <div>
                  <h2>{card.word}</h2>
                  <p className="flashcard-reveal">Click to reveal</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button className="anotherSongBtn" onClick={() => navigate("/")}>
        Search Another Song
      </button>
    </div>
  );
}

export default Bookmark;

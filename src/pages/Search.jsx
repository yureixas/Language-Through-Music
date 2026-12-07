
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSong } from "../backend/songBackend";
import { getDefinition } from "../backend/wikitionaryBackend";

function Search() {
  const [songTitle, setSongTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("es");
  const [targetLanguage, setTargetLanguage] = useState("en");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [songData, setSongData] = useState(null);


  const navigate = useNavigate();

  async function handleSearch(e) {
    e.preventDefault();

    setError("");
    setLoading(true);
    
    try {
      // Retrieve song lyrics
      const song = await getSong(songTitle, artist);

      // Separate lyrics into lines
      const lines = song.lyrics.split("\n").filter(
        (line) => line.trim() !== ""
      );

      // Create one flashcard per unique word
      const words = [
        ...new Set(
          lines.flatMap((line) =>
            line.match(/[\p{L}]+/gu) || []
          ).map((word) => word.toLowerCase())
        ),
      ];

      // Retrieve dictionary definitions
      const flashcards = await Promise.all(
        words.map(async (word) => {
          let definitions = null;

          try {
            definitions = await getDefinition(
              word,
              sourceLanguage
            );

            
          } catch (error) {
            console.log(`No definition for ${word}`);
          }

          // Find a lyric line containing the word
          const context = lines.find((line) =>
            line.toLowerCase().match(
              new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, "u")
            )
          );

          return {
            word,
            definitions,
            context: context || "",
          };
        })
      );

      // Navigate to Bookmark page

      
      navigate("/bookmark", {
        state: {
          song,
          flashcards,
          sourceLanguage,
          targetLanguage,
        },
      });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
}
  

  return (
    <div className="search-page">
      <div>
        <h1>Language Through Music</h1>
        <p>
          Generate vocabulary flashcards by entering a song
          and learn new words in context
        </p>
      </div>

      <form className="search-form" onSubmit={handleSearch}>

        <label htmlFor="song_title">Song Title</label>
        <input
          type="text"
          className="form-control"
          name="song_title"
          id="song_title"
          value={songTitle}
          onChange={(e) => setSongTitle(e.target.value)}
          required
        />

        <label htmlFor="artist">Artist Name</label>
        <input
          type="text"
          className="form-control"
          name="artist"
          id="artist"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
        />

        <label htmlFor="source_language">Original Language</label>
        <select
          className="form-control"
          name="source_language"
          id="source_language"
          value={sourceLanguage}
          onChange={(e) => setSourceLanguage(e.target.value)}
          required
        >
          <option value="es">Spanish</option>
          <option value="en">English</option>
          <option value="fr">French</option>
          <option value="it">Italian</option>
          <option value="de">German</option>
          <option value="pt">Portuguese</option>
          <option value="ru">Russian</option>
        </select>

        <label htmlFor="target_language">Translate To</label>
        <select
          className="form-control"
          name="target_language"
          id="target_language"
          value={targetLanguage}
          onChange={(e) => setTargetLanguage(e.target.value)}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="it">Italian</option>
          <option value="de">German</option>
          <option value="pt">Portuguese</option>
          <option value="ru">Russian</option>
        </select>

        <p className="mt-2" id="language_opts">
          <i>*Only language options right now... There may be more in the future</i>
        </p>

        <button type="submit">Generate Flashcards</button>
      </form>

      {error && <p>{error}</p>}
    </div>
  );
}

export default Search;

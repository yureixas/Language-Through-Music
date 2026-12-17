import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createFlashcards } from "../backend/songBackend";
import { setDoc, getDoc, doc } from "firebase/firestore";
import  { db, auth} from '../firebase'; 
import { onAuthStateChanged} from "firebase/auth";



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
    // Stop listening when the Lounge disappears from the screen
    return unsubscribe;
  }, []);
  
  if (user === null) {
    
    return (
      <div className="search-page">
        <p>
          Checking you're logged in...
        </p>
      </div>
    );
  }

  async function handleSearch(e) {
    e.preventDefault();

    if (search) return;

    setError("");
    setSearch(true);
    
    try {
    const result = await createFlashcards( songTitle, artist, sourceLanguage, targetLanguage );
      

      const setId = `${result.song.id}_${targetLanguage}`;
      const ref = doc(db, "flashcardSets", setId)
      const snap = await getDoc(ref);


      
    if (!snap.exists()){
    
      await setDoc (ref, {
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
    } 
    finally{
      setSearch(false);
    }
}
  

  return (
    <div className="search-page">
      <div className="search-title">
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
          disabled={search}
        />

        <label htmlFor="artist">Artist Name <i>(Optional)</i></label>
        <input
          type="text"
          className="form-control"
          name="artist"
          id="artist"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          disabled={search}
        />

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

        <p>
          <i>*Only language options right now... There may be more in the future</i>
        </p>

        <button type="submit" disabled={search}>Generate Flashcards</button>

        {search && <p className="search">Searching and creating flashcards... Please hold on</p>}

      </form>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default Search;









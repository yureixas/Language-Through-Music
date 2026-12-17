import { useLocation, useNavigate, useParams} from "react-router-dom";
import { useState, useEffect } from "react";
import {doc, getDoc, setDoc} from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

function FlashcardSet() {
  const { setId } = useParams();
  const [user, setUser] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [revealedCards, setRevealedCards] = useState([]);
  const [set, setSet] = useState(location.state?.flashcards ? location.state : null);
  const [isSaved, setIsSaved] = useState(location.state?.isSaved ?? false);
 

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
  }, []);

 

   

 

  useEffect(() => {
    async function load() {
     
      const snap = await getDoc(doc(db, "flashcardSets", setId));
      if (snap.exists()) {

        //Saved set
        setSet(snap.data());     

      } else {

        navigate("/search");
      }
    }
    load();
  }, [setId, user]);


  

async function saveSet() {
  try {
    const ref = doc(db, "flashcardSets", setId);

    await setDoc(ref, {
      ...set, userId: user.uid
    });

    
    navigate("/bookmarks");

  } catch (err) {
    console.error(err);
    setError("Couldn't save this set. Try again.");
  }
}



  function toggleCard(word) {
    setRevealedCards((previous) =>
      previous.includes(word)
        ? previous.filter((item) => item !== word)
        : [...previous, word]
    );
  }

  if (!user || !set) {
    return <div className="flashcard-set-page"><p>Loading flashcard set...</p></div>;
  }

const song = set.song;
const flashcards = set.flashcards || [];

if (!song) {
  return (
    <div>
      <h2>No song found</h2>
      <button onClick={() => navigate("/")}>Back to Search</button>
    </div>
  );
}
  


  return (
    <div className="flashcard-set-page">
     <div className="song-info-nav">
        <div className="song-info">
          <h1>{song.title}</h1>
          <h3>{song.artist}</h3>
        </div>
     
      <p>{flashcards.length} vocabulary words </p>
      
    </div>

      <div className="flashcard-grid">
        {flashcards.map((card, index) => { 

          return (
            <div className="flashcard" key={card.word} onClick={() => navigate(`/flashcard-set/${setId}/cards/${index}`, { state: { ...set, isSaved }, })}>
               <h2>{card.word}</h2>
               <p className="flashcard-reveal">Click to view card</p>
             </div>
            );
          })}
          
      </div>

    <div className="songbtnContainer">
        <button className="anotherSongBtn" onClick={() => navigate("/")}>
          Search Another Song
        </button>
      </div>
    </div>
  );
}

export default FlashcardSet

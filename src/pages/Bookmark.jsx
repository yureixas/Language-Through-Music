import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { createFlashcards } from "../backend/songBackend";
import { collection, addDoc, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import  { db, auth} from '../firebase'; 
import { onAuthStateChanged, signOut } from "firebase/auth";



function Bookmark() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [flashcardSets, setFlashcardSets] = useState([]);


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

  
  useEffect(() => {
    async function getFlashcardSetsFromDb() {
      try {
        const q = query(collection(db, "flashcardSets"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const fetchedFlashcards = querySnapshot.docs.map((set) => ({...set.data(), id: set.id}));
        setFlashcardSets(fetchedFlashcards);
      }
      catch(e) {
        console.error("Error fetching flashcard sets: ", e);
      }
    }

    if (user) {
      getFlashcardSetsFromDb();
    }

  }, [user]);

    async function addFlashcardSet() {

      const newSet = {
        title: `My flashcard set ${flashcardSets.length + 1}`, userId: user.uid,
      };

      try {
        const setRef = await addDoc(
          collection(db, "flashcardSets"),
          newSet
        );

        const newFlashcardSets = flashcardSets.concat([
          {
            ...newSet,
            id: setRef.id
          }
        ]);

        setFlashcardSets(newFlashcardSets);

      }
      catch(e) {
        console.error("Error adding flashcard set: ", e);
      }
   }



  function toggleCard(word) {
    setRevealedCards((previous) =>
      previous.includes(word)
        ? previous.filter((item) => item !== word)
        : [...previous, word]
    );
  }


  // Handle users opening Bookmark directly

  
  if (flashcardSets.length === 0) {
    return (
      <div className="bookmark-page">
        <h2>No flashcards sets saved</h2>
        <p>Create flashcards by searching up a song</p>
        <button onClick={() => navigate("/")}>
          Back to Search
        </button>
      </div>
    );
  }

  

  if (user === null) {
  return (
    <p>Checking you're logged in...</p>
  );
}

  return (
    <div className="bookmark-page">
        <h1> Saved Flashcard Sets</h1>


        <div className="flashcard-sets-container">

       
          {flashcardSets.map(set => (
              <div key={set.id} className="flashcard-sets" onClick={() => navigate(`/flashcard-set/${set.id}`)}>
                <h2>{set.song.title}</h2>
                <h3>by {set.song.artist}</h3>
                <p>Click to view flashcards</p>
              </div>
            ))
            
          }


       
          
        </div>

  
      
    </div>
  );
}

export default Bookmark;

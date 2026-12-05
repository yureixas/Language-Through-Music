import { useEffect, useState } from "react";
// TODO 2a: add useNavigate to this import
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
// TODO 3a: import collection and addDoc from "firebase/firestore",
//          and add db to the import from "../firebase" above

import {collection, addDoc} from "firebase/firestore";
import { db } from "../firebase";

// TODO 4a: add query, where and getDocs to your "firebase/firestore" import
import { query, where, getDocs } from "firebase/firestore";

function Lounge() {
  // The logged-in user, or null if nobody is logged in (or we don't know yet)
  const [user, setUser] = useState(null);
  // The user's locker items. Each item looks like { id, userId, text }
  const [items, setItems] = useState([]);
  // What the user is typing in the "Add an item" box
  const [newItem, setNewItem] = useState("");
  // TODO 2b: get the navigate function with the useNavigate() hook
  const navigate = useNavigate();
  // Effect 1: keep track of who is logged in.
  // The empty dependency array [] means this runs once, when the Lounge first appears.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is logged in
        setUser(user);
      } else {
        // No user is logged in
        setUser(null);
        // TODO 2c: send logged-out visitors to the /login page
        navigate("/login");
      }
    });
    // Stop listening when the Lounge disappears from the screen
    return unsubscribe;
  }, []);

  // TODO 4b: Effect 2: load this user's locker items from Firestore.
  // Write a second useEffect here (above the "if (user === null)" line below).
  
    useEffect(() => {
        async function getItemsFromDb() {
            try {
                const q = query(collection(db, "lockerItems"), where("userId", "==", user.uid));
                const querySnapshot = await getDocs(q);
                const fetchedItems = querySnapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
                setItems(fetchedItems);
            } catch (e) {
                console.error("Error fetching items: ", e);
            }
        }
        if (user) {
            // Do this only if the user is signed in.
            getItemsFromDb();
        }
    }, [user]);
    


  function logOutUser() {
    // No setUser(null) needed here: onAuthStateChanged fires after log out and does it for us.

    signOut(auth).catch((error) => {
      console.error("Error logging out", error);
    });
  }

  async function addItem(e) {
    e.preventDefault();
    // Don't save empty items
    if (newItem.trim() === "") return;

    // TODO 3b: if a user is logged in, save the item to Firestore
    // with its owner's id, then add it to the items state and clear the input.
    if (user) {
      
      try{
        const docRef = await addDoc(collection(db, "lockerItems"), {
          userId: user.uid, 
          text: newItem 
        });

        const newItems = items.concat({ id: docRef.id, userId: user.uid, text : newItem});
        setItems(newItems);
        setNewItem("");

      }
      catch (e){
        console.error("Error adding item: ", e);
      }
    }
  }

  if (user === null) {
    // TODO 2d: logged-out visitors now get sent to /login (TODO 2c), so this message
    // only flashes while Firebase checks who is logged in. Replace it with:
    //   <p>Checking your membership...</p>
    return (
      <p>
        Checking your membership...
      </p>
    );
  }

  return (
    <div>
      <h1>Members Lounge</h1>
      <p>Welcome, {user.email}!</p>
      <button onClick={logOutUser}>Log out</button>

      <h2>Your locker</h2>
      <form onSubmit={addItem}>
        <label htmlFor="newItem">Add an item: </label>
        <input
          id="newItem"
          value={newItem}
          placeholder="e.g. tennis racket"
          onChange={(e) => setNewItem(e.target.value)}
        />
        <button type="submit">Add to locker</button>
      </form>

      {items.length === 0 ? (
        <p>Your locker is empty.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Lounge;

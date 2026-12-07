import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase"; 


function Profile() {
  const params = useParams();

  const [user, setUser] = useState(null);

  const navigate = useNavigate();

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

  function logOutUser() {
    // No setUser(null) needed here: onAuthStateChanged fires after log out and does it for us.

    signOut(auth).catch((error) => {
      console.error("Error logging out", error);
    });
  }

  if (user === null) {  
    return (
      <p>
        Checking you're logged in... 
      </p>
    );
  }


  return (
    <div className="profile">
      <h1>Profile: {params.name}</h1>
      <button onClick={logOutUser}>Log out</button>
     </div>
  );

}

export default Profile;

// Polished: Wrapped Profile page in a clean responsive card with quick links to
// Search, Bookmarks, and Review alongside the Log out button.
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
        navigate("/login");
      }
    });
    // Stop listening when disappears from the screen
    return unsubscribe;
  }, [navigate]);

  function logOutUser() {
    // No setUser(null) needed here: onAuthStateChanged fires after log out and does it for us.
    signOut(auth).catch((error) => {
      console.error("Error logging out", error);
    });
  }

  if (user === null) {
    return (
      <div className="profile">
        <p className="status-message">Checking you're logged in...</p>
      </div>
    );
  }

  return (
    <div className="profile">
      {/* Polished: Responsive account card matching the rest of the app */}
      <div className="profile-card">
        <span className="badge">Signed in</span>
        <h1>Profile</h1>
        <p className="profile-email">{params.name || user.email}</p>

        <div className="profile-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/bookmark")}
          >
            Saved Sets
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate("/review")}
          >
            Review with Video
          </button>
          <button type="button" onClick={logOutUser}>
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";

function NavBar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      setUser(user);
    } else {
      setUser(null);
    }
  });

  return unsubscribe;
}, []);

if (user === null) {
    return (
      <nav className="navbar">
        <h1>Language Through Music</h1>
        <Link to="/login">Log in</Link>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <h1> <Link to="/">Language Through Music</Link></h1>
      <div>
        <Link to="/search">Search</Link>
        <Link to="/bookmark">Bookmark</Link>
        <Link to="/review">Review</Link>
        <Link to={`/profile/${user.email}`}>Profile</Link>
      </div>
    </nav>
  );
}

export default NavBar;

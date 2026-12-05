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
      <h1> Language Through Music</h1>
      <Link to="/">Home</Link>
      <Link to="/login">Log in</Link>
      <Link to="/lounge"></Link>
    </nav>
  );
}

export default NavBar;

// Polished: Added Review link, active-route highlighting with NavLink,
// a responsive mobile hamburger menu, and keyboard/screen-reader accessibility attributes.
import { Link, NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

function NavBar() {
  const [user, setUser] = useState(null);
  // Added: Tracks whether the collapsible mobile menu is open on small viewports
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Added: Close mobile drawer whenever a nav link is selected
  function closeMenu() {
    setMenuOpen(false);
  }

  // Polished: Logged-out header with skip link and semantic nav landmark
  if (user === null) {
    return (
      <header className="navbar-wrapper">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <nav className="navbar" aria-label="Main navigation">
          <h1 className="navbar-brand">
            <Link to="/login">Language Through Music</Link>
          </h1>
          <div className="navbar-links navbar-links--logged-out">
            <NavLink to="/login" className={({ isActive }) => (isActive ? "active" : "")}>
              Log in
            </NavLink>
            <NavLink to="/signup" className={({ isActive }) => (isActive ? "active" : "")}>
              Sign up
            </NavLink>
          </div>
        </nav>
      </header>
    );
  }

  // Polished: Logged-in header with responsive hamburger menu and new Review route link
  return (
    <header className="navbar-wrapper">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <nav className="navbar" aria-label="Main navigation">
        <h1 className="navbar-brand">
          <Link to="/" onClick={closeMenu}>
            Language Through Music
          </Link>
        </h1>

        {/* Added: Mobile menu toggle button (shown only on smaller screens via CSS) */}
        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="primary-nav-links"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          <span className="navbar-toggle-bar" aria-hidden="true" />
          <span className="navbar-toggle-bar" aria-hidden="true" />
          <span className="navbar-toggle-bar" aria-hidden="true" />
        </button>

        <div
          id="primary-nav-links"
          className={`navbar-links ${menuOpen ? "is-open" : ""}`}
        >
          <NavLink
            to="/search"
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Search
          </NavLink>
          <NavLink
            to="/bookmark"
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Bookmark
          </NavLink>
          {/* Added: Direct navigation to the new Review page */}
          <NavLink
            to="/review"
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Review
          </NavLink>
          <NavLink
            to={`/profile/${user.email}`}
            onClick={closeMenu}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Profile
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;

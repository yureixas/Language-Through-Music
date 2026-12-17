// Polished: Added routes for Review (/review and /review/:setId) and wrapped Routes
// in a semantic <main> landmark for better screen-reader and keyboard accessibility.
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Search from "./pages/Search";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Bookmark from "./pages/Bookmark";
import Review from "./pages/Review";
import FlashcardSet from "./pages/FlashcardSet";
import Flashcard from "./pages/Flashcard";
import "./App.css";

function App() {
  return (
    <Router>
      <NavBar />
      {/* Added: Semantic main landmark paired with the skip-to-content link in NavBar */}
      <main id="main-content" className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/search" replace />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/search" element={<Search />} />
          <Route path="/bookmark" element={<Bookmark />} />
          {/* Added: Review routes — /review shows a set picker, /review/:setId opens video + flashcard review */}
          <Route path="/review" element={<Review />} />
          <Route path="/review/:setId" element={<Review />} />
          <Route path="/flashcard-set/:setId" element={<FlashcardSet />} />
          <Route path="/flashcard-set/:setId/cards/:cardId" element={<Flashcard />} />
          <Route path="/profile/:name" element={<Profile />} />
          {/* Catch-all 404 route: matches any URL the routes above don't */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;

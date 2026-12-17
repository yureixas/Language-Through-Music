// Nothing to change in this file.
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
      <Routes>
        <Route path="/" element={<Navigate to="/search" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/search" element={<Search />} />
        <Route path="/bookmark" element={<Bookmark />} />
        <Route path="/review" element={<Review />} />
        <Route path="/flashcard-set/:setId" element={<FlashcardSet />} />
        <Route path="/flashcard-set/:setId/cards/:cardId" element={<Flashcard />} />
        <Route path="/profile/:name" element={<Profile />} />
        {/* Catch-all 404 route: matches any URL the routes above don't */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;

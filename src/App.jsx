// Nothing to change in this file.
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Lounge from "./pages/Lounge";
import NotFound from "./pages/NotFound";
import Member from "./pages/Member";
import "./App.css";

function App() {
  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/lounge" element={<Lounge />} />
        <Route path="/members/:name" element={<Member />} />
        {/* Catch-all 404 route: matches any URL the routes above don't */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;

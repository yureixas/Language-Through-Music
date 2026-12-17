// Polished: Moved submit handler to <form onSubmit> for Enter-key accessibility,
// added required/autoComplete attributes for mobile devices, and added role="alert" on errors.
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  function loginUser(e) {
    e.preventDefault();
    setErrorMessage(null);
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Signed in
        navigate("/search");
      })
      .catch((error) => {
        console.error(error.code, error.message);
        setErrorMessage(error.message);
      });
  }

  return (
    <div className="login">
      <form className="login-form" onSubmit={loginUser}>
        <h2>Log in</h2>
        <p className="auth-subtitle">Welcome back! Sign in to access your music flashcards.</p>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            value={email}
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            value={password}
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit">Log in</button>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>

        {errorMessage && (
          <p className="error" role="alert">
            {errorMessage}
          </p>
        )}
      </form>
    </div>
  );
}

export default Login;

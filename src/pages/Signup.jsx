// Polished: Moved submit handler to <form onSubmit> for Enter-key accessibility,
// added required/minLength/autoComplete attributes for mobile keyboards, and styled fields consistently.
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  function signUpUser(e) {
    e.preventDefault();
    setErrorMessage(null);
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        // Signed up
        navigate("/login");
      })
      .catch((error) => {
        console.error(error.code, error.message);
        setErrorMessage(error.message);
      });
  }

  return (
    <div className="login">
      <form className="login-form" onSubmit={signUpUser}>
        <h2>Sign up</h2>
        <p className="auth-subtitle">Create an account to save and review vocabulary sets.</p>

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
          <label htmlFor="password">Password (6+ characters)</label>
          <input
            value={password}
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            minLength={6}
            required
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit">Sign up</button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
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

export default Signup;

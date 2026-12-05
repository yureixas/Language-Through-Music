import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { Link } from "react-router-dom";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(null);

  function signUpUser(e) {
    e.preventDefault();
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
      <form className="login-form">
         <h2>Sign up</h2>
        <label htmlFor="email">Email: </label>
        <input value={email} type="email" id="email" name="email"
          onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Password (6+ characters): </label>
        <input value={password} type="password" id="password" name="password"
          onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" onClick={signUpUser}>Sign up</button>
        <p> Already have an account? <Link to="/login">Log in</Link></p>
      </form>
      {errorMessage && <p className="error">{errorMessage}</p>}
    </div>
  );
}

export default Signup;

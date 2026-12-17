// Polished: Wrapped 404 page content inside a responsive card with styled home link button.
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found">
      <div className="empty-state-card">
        <span className="badge">404</span>
        <h1>Page not found</h1>
        <p>Sorry, we couldn't find that page.</p>
        <Link to="/" className="btn-link">
          Go back home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;

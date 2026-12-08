import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="center-text">
      <h1>Page not found</h1>
      <p className="muted">That address doesn't exist.</p>
      <Link to="/chat">Back to chat</Link>
    </div>
  );
}
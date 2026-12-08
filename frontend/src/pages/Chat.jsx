import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h1>Welcome, {user.full_name}</h1>
      <p className="muted">
        Role: {user.role === "hr_admin" ? "HR Admin" : "Employee"}
      </p>
      <p>The chat interface comes in Step 16.</p>
    </div>
  );
}
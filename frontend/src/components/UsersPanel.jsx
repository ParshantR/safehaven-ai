import { useCallback, useEffect, useState } from "react";
import { apiGet, apiPatch } from "../api/client";
import { useAuth } from "../context/useAuth";
import useAutoClear from "../hooks/useAutoClear";

export default function UsersPanel() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useAutoClear(error, setError);

  const load = useCallback(async () => {
    try {
      setUsers(await apiGet("/admin/users"));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    apiGet("/admin/users")
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  async function changeRole(u, role) {
    setError("");
    try {
      await apiPatch(`/admin/users/${u.id}/role`, { role });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h2>Users</h2>
      {error && <p className="error">{error}</p>}
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.full_name}</td>
              <td>{u.email}</td>
              <td>
                {u.id === me.id ? (
                  <span className="muted">HR Admin (you)</span>
                ) : (
                  <select value={u.role} onChange={(e) => changeRole(u, e.target.value)}>
                    <option value="employee">Employee</option>
                    <option value="hr_admin">HR Admin</option>
                  </select>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
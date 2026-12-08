import { useCallback, useEffect, useState } from "react";
import { apiDelete, apiGet, apiPatch, apiUpload } from "../api/client";
import useAutoClear from "../hooks/useAutoClear";

export default function DocumentsPanel() {
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [accessLevel, setAccessLevel] = useState("general");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useAutoClear(message, setMessage);
  useAutoClear(error, setError);

  const load = useCallback(async () => {
    try {
      setDocuments(await apiGet("/documents"));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    apiGet("/documents")
      .then(setDocuments)
      .catch((err) => setError(err.message));
  }, []);

  async function handleUpload(event) {
    event.preventDefault();
    if (!file) return;
    setError("");
    setMessage("");
    setUploading(true);

    const form = new FormData();
    form.append("file", file);
    if (title.trim()) form.append("title", title.trim());
    form.append("access_level", accessLevel);

    try {
      const doc = await apiUpload("/documents", form);
      setMessage(`Uploaded "${doc.title}": ${doc.page_count} pages, ${doc.chunk_count} chunks.`);
      setFile(null);
      setTitle("");
      event.target.reset();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(doc) {
    if (!window.confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    setError("");
    try {
      await apiDelete(`/documents/${doc.id}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRename(doc) {
    const newTitle = window.prompt("New title:", doc.title);
    if (!newTitle || newTitle.trim() === doc.title) return;
    setError("");
    try {
      await apiPatch(`/documents/${doc.id}`, { title: newTitle });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLevelChange(doc, level) {
    setError("");
    try {
      await apiPatch(`/documents/${doc.id}`, { access_level: level });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="panel">
      <h2>Documents</h2>

      <form className="upload-form" onSubmit={handleUpload}>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0] || null)}
          required
        />
        <input
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value)}>
          <option value="general">General (all employees)</option>
          <option value="hr_only">HR only</option>
        </select>
        <button type="submit" disabled={uploading || !file}>
          {uploading ? "Processing..." : "Upload"}
        </button>
      </form>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <table className="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Access</th>
            <th>Pages</th>
            <th>Chunks</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {documents.length === 0 && (
            <tr>
              <td colSpan="5" className="muted">No documents uploaded yet</td>
            </tr>
          )}
          {documents.map((d) => (
            <tr key={d.id}>
              <td>{d.title}</td>
              <td>
                <select
                  value={d.access_level}
                  onChange={(e) => handleLevelChange(d, e.target.value)}
                >
                  <option value="general">General</option>
                  <option value="hr_only">HR only</option>
                </select>
              </td>
              <td>{d.page_count}</td>
              <td>{d.chunk_count}</td>
              <td className="actions">
                <button className="link-button" onClick={() => handleRename(d)}>Rename</button>
                <button className="link-button danger" onClick={() => handleDelete(d)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
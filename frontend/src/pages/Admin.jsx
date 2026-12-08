import DocumentsPanel from "../components/DocumentsPanel";
import UsersPanel from "../components/UsersPanel";

export default function Admin() {
  return (
    <div className="page">
      <h1>Admin Dashboard</h1>
      <DocumentsPanel />
      <UsersPanel />
    </div>
  );
}
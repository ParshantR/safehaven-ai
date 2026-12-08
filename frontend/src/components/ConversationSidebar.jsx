export default function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onDelete,
  onNew,
}) {
  return (
    <aside className="sidebar">
      <button className="new-chat-btn" onClick={onNew}>
        + New chat
      </button>

      <div className="sidebar-list">
        {conversations.length === 0 && (
          <p className="muted sidebar-empty">No conversations yet</p>
        )}
        {conversations.map((c) => (
          <div
            key={c.id}
            className={`sidebar-item ${c.id === activeId ? "active" : ""}`}
          >
            <button className="sidebar-title" onClick={() => onSelect(c.id)}>
              {c.title}
            </button>
            <button
              className="sidebar-delete"
              title="Delete conversation"
              onClick={() => onDelete(c.id)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
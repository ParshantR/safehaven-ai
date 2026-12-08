import { useState } from "react";

function CitationItem({ citation }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="citation">
      <button className="citation-toggle" onClick={() => setOpen(!open)}>
        📄 {citation.title}, Page {citation.page_number}
      </button>
      {open && <p className="citation-snippet">"{citation.snippet}"</p>}
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const notFound = !isUser && message.answered === false;
  const citations = message.citations || [];

  return (
    <div className={`bubble-row ${isUser ? "right" : "left"}`}>
      <div
        className={`bubble ${isUser ? "bubble-user" : "bubble-ai"} ${
          notFound ? "bubble-warning" : ""
        }`}
      >
        <p className="bubble-text">{message.content}</p>
        {citations.length > 0 && (
          <div className="citations">
            <span className="muted">Sources</span>
            {citations.map((c) => (
              <CitationItem key={`${c.document_id}-${c.page_number}`} citation={c} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
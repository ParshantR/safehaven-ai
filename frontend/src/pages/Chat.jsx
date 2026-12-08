import { useEffect, useRef, useState } from "react";
import { apiPost } from "../api/client";
import MessageBubble from "../components/MessageBubble";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function handleSend(event) {
    event.preventDefault();
    const text = question.trim();
    if (text.length < 3 || sending) return;

    setError("");
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setSending(true);

    try {
      const result = await apiPost("/chat", {
        question: text,
        conversation_id: conversationId,
      });
      setConversationId(result.conversation_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
          answered: result.answered,
          citations: result.citations,
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function startNewChat() {
    setMessages([]);
    setConversationId(null);
    setError("");
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h2>Ask about company policy</h2>
        <button className="link-button" onClick={startNewChat}>
          + New chat
        </button>
      </div>

      <div className="chat-window">
        {messages.length === 0 && (
          <p className="muted center-text">
            Try: "How many weeks of parental leave do I get?"
          </p>
        )}
        {messages.map((m, i) => (
          <MessageBubble key={i} message={m} />
        ))}
        {sending && <p className="muted typing">Searching policies...</p>}
        <div ref={bottomRef} />
      </div>

      {error && <p className="error">{error}</p>}

      <form className="chat-input" onSubmit={handleSend}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type your question..."
          maxLength={500}
          disabled={sending}
        />
        <button type="submit" disabled={sending || question.trim().length < 3}>
          Send
        </button>
      </form>
    </div>
  );
}
import { useCallback, useEffect, useRef, useState } from "react";
import { apiDelete, apiGet, apiPost } from "../api/client";
import ConversationSidebar from "../components/ConversationSidebar";
import MessageBubble from "../components/MessageBubble";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      setConversations(await apiGet("/chat/conversations"));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    apiGet("/chat/conversations")
      .then(setConversations)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  function startNewChat() {
    setMessages([]);
    setConversationId(null);
    setError("");
  }

  async function openConversation(id) {
    if (sending) return;
    setError("");
    try {
      const data = await apiGet(`/chat/conversations/${id}`);
      setMessages(data.messages);
      setConversationId(id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteConversation(id) {
    if (!window.confirm("Delete this conversation?")) return;
    try {
      await apiDelete(`/chat/conversations/${id}`);
      if (id === conversationId) startNewChat();
      await loadConversations();
    } catch (err) {
      setError(err.message);
    }
  }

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
      loadConversations(); // refresh the sidebar order and titles
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-layout">
      <ConversationSidebar
        conversations={conversations}
        activeId={conversationId}
        onSelect={openConversation}
        onDelete={deleteConversation}
        onNew={startNewChat}
      />

      <div className="chat-page">
        <div className="chat-header">
          <h2>Ask about company policy</h2>
        </div>

        <div className="chat-window">
          {messages.length === 0 && (
            <p className="muted center-text">
              Try: "How many weeks of parental leave do I get?"
            </p>
          )}
          {messages.map((m, i) => (
            <MessageBubble key={m.id ?? i} message={m} />
          ))}
          {sending && (
            <div className="bubble-row left">
              <div className="bubble bubble-ai typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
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
    </div>
  );
}
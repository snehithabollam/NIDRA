import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { askAI } from "../services/api";
import "./AIAssistant.css";

function AIAssistant() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hi! 👋 I'm NIDRA AI Assistant. I can help you with safety guidance, emergency situations, travel safety, and more."
    }
  ]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userMessage
      }
    ]);

    setMessage("");

    try {
      const response = await askAI(userMessage);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: response.data.response
        }
      ]);
    } catch (error) {
      console.error("AI request error:", error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            error.response?.data?.message ||
            "⚠️ Unable to connect to NIDRA AI. Please try again."
        }
      ]);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="ai-assistant-page">

      <div className="ai-header">
  <div>
    <h1>🤖 NIDRA AI Assistant</h1>
    <p>Your intelligent safety companion</p>
  </div>

  <div className="ai-header-actions">
    <div className="ai-status">
      🟢 Online
    </div>

    <button
      className="dashboard-button"
      onClick={() => navigate("/dashboard")}
    >
      🏠 Dashboard
    </button>
  </div>
</div>

      <div className="ai-chat-container">

        <div className="chat-messages">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`chat-message ${msg.sender}`}
            >
              <div className="message-bubble">
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div className="quick-actions">

          <button
            onClick={() =>
              setMessage(
                "What should I do if someone is following me?"
              )
            }
          >
            🛡️ Being followed
          </button>

          <button
            onClick={() =>
              setMessage(
                "How can I stay safe during my journey?"
              )
            }
          >
            🧭 Travel safety
          </button>

          <button
            onClick={() =>
              setMessage(
                "What should I do in an emergency?"
              )
            }
          >
            🚨 Emergency help
          </button>

        </div>

        <div className="chat-input-area">

          <input
            type="text"
            placeholder="Ask NIDRA about your safety..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button onClick={handleSend}>
            Send ➤
          </button>

        </div>

      </div>

      <div className="ai-disclaimer">
        ⚠️ NIDRA AI provides general safety guidance. In an
        immediate emergency, contact local emergency services.
      </div>

    </div>
  );
}

export default AIAssistant;
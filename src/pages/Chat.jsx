import { useContext } from "react";
import { dataContext } from "../context/UserContext";

function formatMessageText(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function Chat() {
  const { messages, loading, error, feature } = useContext(dataContext);

  return (
    <div className="chat-page" aria-live="polite">
      {messages.map((message, index) => (
        <div className={message.role === "user" ? "user" : "ai"} key={`${message.role}-${index}`}>
          <strong>{message.role === "user" ? "You" : "AI"}</strong>
          {message.text && <p>{formatMessageText(message.text)}</p>}
          {message.image && <img className="message-image" src={message.image} alt="Uploaded image" />}
          {message.imageUrl && (
            <img className="generated-image" src={message.imageUrl} alt="AI generated result" />
          )}
          {message.provider && (
            <small>
              {message.imageUrl ? "Generated with" : "Answered by"} {message.provider}
            </small>
          )}
        </div>
      ))}
      {loading && (
        <div className="ai loading-message">
          <span className="loading-spinner" />
          <span>
            {feature === "genImg"
              ? "Ultron is bringing your image to life..."
              : "Ultron is connecting the dots..."}
          </span>
        </div>
      )}
      {error && <div className="request-error" role="alert">{error}</div>}
    </div>
  );
}

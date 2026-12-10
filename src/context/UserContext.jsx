import { createContext, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const dataContext = createContext();

export default function UserContext({ children }) {
  const [startRes, setStartRes] = useState(false);
  const [popUp, setPopUp] = useState(false);
  const [input, setInput] = useState("");
  const [feature, setFeature] = useState("chat");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const value = {
    startRes,
    setStartRes,
    popUp,
    setPopUp,
    input,
    setInput,
    feature,
    setFeature,
    selectedImage,
    setSelectedImage,
    imagePreview,
    setImagePreview,
    messages,
    setMessages,
    loading,
    setLoading,
    error,
    setError,
  };

  return <dataContext.Provider value={value}>{children}</dataContext.Provider>;
}

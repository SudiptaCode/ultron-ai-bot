import "../App.css";
import { RiImageAiLine, RiImageAddLine } from "react-icons/ri";
import { MdChatBubbleOutline } from "react-icons/md";
import { FaPlus } from "react-icons/fa";
import { FaArrowUpLong } from "react-icons/fa6";
import { useContext, useEffect, useRef } from "react";
import { dataContext } from "../context/UserContext";
import { describeUploadedImage, generateImage, generateText } from "../services/ai";
import Chat from "./Chat";

export default function Home() {
  const {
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
    setMessages,
    loading,
    setLoading,
    setError,
  } = useContext(dataContext);

  const fileInputRef = useRef(null);
  const previewUrls = useRef(new Set());
  const requestIdRef = useRef(0);

  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );

  function chooseImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to upload.");
      return;
    }

    setError("");
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      previewUrls.current.delete(imagePreview);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.add(previewUrl);
    setSelectedImage(file);
    setImagePreview(previewUrl);
    setFeature("chat");
    setPopUp(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const prompt = input.trim();
    if (loading || (!prompt && !selectedImage)) return;

    const requestId = ++requestIdRef.current;
    const userText = prompt || "Describe this image";
    const imageToAnalyze = selectedImage;
    setStartRes(true);
    setMessages((current) => [
      ...current,
      { role: "user", text: userText, image: imagePreview },
    ]);
    setInput("");
    setSelectedImage(null);
    setImagePreview("");
    setError("");
    setLoading(true);

    try {
      const isImageGeneration = feature === "genImg";
      const result = isImageGeneration
        ? await generateImage(userText)
        : imageToAnalyze
          ? await describeUploadedImage(userText, imageToAnalyze)
          : await generateText(userText);

      if (requestId !== requestIdRef.current) return;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          ...(isImageGeneration ? { imageUrl: result.value } : { text: result.value }),
          provider: result.provider,
        },
      ]);
    } catch (requestError) {
      if (requestId === requestIdRef.current) {
        setError(requestError.message || "The request could not be completed.");
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  function removeSelectedImage() {
    URL.revokeObjectURL(imagePreview);
    previewUrls.current.delete(imagePreview);
    setSelectedImage(null);
    setImagePreview("");
  }

  function selectImageGeneration() {
    if (selectedImage) removeSelectedImage();
    setFeature("genImg");
    setPopUp(false);
  }

  function selectTextChat() {
    setFeature("chat");
    setPopUp(false);
  }

  function returnToStart() {
    requestIdRef.current += 1;
    if (imagePreview) {
      removeSelectedImage();
    } else {
      setSelectedImage(null);
      setImagePreview("");
    }
    setStartRes(false);
    setPopUp(false);
    setInput("");
    setFeature("chat");
    setMessages([]);
    setLoading(false);
    setError("");
  }

  return (
    <div className="home">
      <nav>
        <button className="logo" type="button" onClick={returnToStart} aria-label="Return to start">
          Ultron AI
        </button>
      </nav>
      {!startRes ? (
        <div className="hero">
          <span id="tag">What can I help with?</span>
          <div className="cate">
            <div className="upImg" onClick={() => fileInputRef.current?.click()}>
              <RiImageAddLine />
              <span>Upload Image</span>
            </div>
            <div className="genImg" onClick={selectImageGeneration}>
              <RiImageAiLine />
              <span>Generate Image</span>
            </div>
            <div className="chat" onClick={selectTextChat}>
              <MdChatBubbleOutline />
              <span>Let&apos;s Chat</span>
            </div>
          </div>
        </div>
      ) : (
        <Chat />
      )}

      <form className="input-box" onSubmit={handleSubmit}>
        <input
          ref={fileInputRef}
          className="hidden-file-input"
          type="file"
          accept="image/*"
          onChange={chooseImage}
          aria-label="Upload an image"
        />
        {imagePreview && (
          <div className="attachment-preview">
            <img src={imagePreview} alt="Selected upload preview" />
            <button type="button" aria-label="Remove selected image" onClick={removeSelectedImage}>
              ×
            </button>
          </div>
        )}
        {popUp ? (
          <div className="pop-up">
            <div className="select-up" onClick={() => fileInputRef.current?.click()}>
              <RiImageAddLine />
              <span>Upload Image</span>
            </div>
            <div className="select-gen" onClick={selectImageGeneration}>
              <RiImageAiLine />
              <span>Generate Image</span>
            </div>
            <div className="select-chat" onClick={selectTextChat}>
              <MdChatBubbleOutline />
              <span>Text Chat</span>
            </div>
          </div>
        ) : null}

        <button
          id="add"
          type="button"
          onClick={() => setPopUp((prev) => !prev)}
          disabled={loading}
          aria-label="Choose a feature"
        >
          {feature === "genImg" ? <RiImageAiLine id="genImg" /> : <FaPlus />}
        </button>
        <input
          type="text"
          placeholder={feature === "genImg" ? "Describe the image to generate..." : "Ask something..."}
          onChange={(event) => setInput(event.target.value)}
          value={input}
          disabled={loading}
          aria-label={feature === "genImg" ? "Describe an image to generate" : "Enter a message"}
        />
        <button
          id="submit"
          type="submit"
          disabled={loading || (!input.trim() && !selectedImage)}
          aria-label="Send"
        >
          {loading ? <span className="button-spinner" /> : <FaArrowUpLong />}
        </button>
      </form>
    </div>
  );
}

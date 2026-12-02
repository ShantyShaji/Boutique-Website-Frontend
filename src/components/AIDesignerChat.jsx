 
import { useState, useRef, useEffect } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
  User,
  LoaderCircle,
  Paperclip,
  Image as ImageIcon,
} from "lucide-react";
import api from "../services/api";

export default function AIDesignerChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [savingDesign, setSavingDesign] = useState(false);
  const [savedImageIds, setSavedImageIds] = useState([]);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! ✨ Welcome to our boutique. I'm your AI Fashion Designer. What outfit would you like to create today?",
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, generatingImage, isOpen]);

  // Send a message to the AI designer
  const sendMessage = async (e) => {
    e.preventDefault();

    const message = input.trim() || (selectedImage ? "Please analyze this uploaded outfit image and help me design an outfit inspired by it." : "");

    if (!message || loading || generatingImage) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map((item) => ({
        role: item.role,
        content: item.content,
      }));

      const response = await api.post("/ai-designer/chat", {
        message,
        history,
        image: selectedImage,
      });

      setSelectedImage(null);
      setImagePreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.reply,
        },
      ]);
    } catch (error) {
      console.error("AI Designer error:", error);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error.response?.data?.message ||
            "Sorry, I couldn't connect right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Select an outfit reference image
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      alert("Please select an image smaller than 4 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setSelectedImage({
        data: reader.result.split(",")[1],
        mimeType: file.type,
      });

      setImagePreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  // Generate an outfit image using Cloudflare Workers AI
  // Generate a new outfit image using the latest design instructions
const generateOutfitImage = async () => {
  if (generatingImage || loading) return;

  // Collect all customer requests in chronological order
  const customerRequests = messages
    .filter((item) => item.role === "user" && item.content?.trim())
    .map((item, index) => `${index + 1}. ${item.content}`)
    .join("\n");

  // Include recent designer responses for additional design context
  const designerResponses = messages
    .filter(
      (item) =>
        item.role === "assistant" &&
        item.content?.trim() &&
        !item.imageUrl
    )
    .slice(-3)
    .map((item) => item.content)
    .join("\n");

  if (!customerRequests) {
    alert("Please describe the outfit you want to create first.");
    return;
  }

 const prompt = `
Create a beautiful, photorealistic bridal outfit based on these customer requirements:

${customerRequests.slice(-1200)}

Design requirements:
- Follow the latest customer preferences.
- Preserve details that have not been changed.
- Include the complete outfit with realistic fabric and embroidery.
- Show the outfit on a professional fashion model.
- Use elegant studio lighting and a clean background.
- No text, logos or watermarks.
`.trim();

if (prompt.length > 1800) {
  alert("Please shorten the outfit description and try again.");
  return;
}

  setGeneratingImage(true);

  try {
    const response = await api.post("/ai-designer/generate-image", {
      prompt,
    });

    const generatedImage = response.data.image;

    if (!generatedImage?.data || !generatedImage?.mimeType) {
      throw new Error("The server did not return a valid image.");
    }

    const imageUrl = `data:${generatedImage.mimeType};base64,${generatedImage.data}`;

    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content:
          "✨ Here is your updated outfit design preview! You can request more changes or generate another version.",
        imageUrl,
      },
    ]);
  } catch (error) {
    console.error("Outfit image generation error:", error);

    setMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        content:
          error.response?.data?.message ||
          error.message ||
          "Sorry, I couldn't generate your outfit image. Please try again.",
      },
    ]);
  } finally {
    setGeneratingImage(false);
  }
};

const hasGeneratedImage = messages.some((message) => message.imageUrl);

const saveDesign = async (message) => {
  if (!message?.imageUrl || savingDesign) return;

  const title = window.prompt(
    "Enter a name for your outfit design:",
    "My Custom Outfit"
  );

  if (!title?.trim()) return;

  setSavingDesign(true);

  try {
    await api.post("/saved-designs", {
      title: title.trim(),
      description: message.content,
      imageUrl: message.imageUrl,
    });

    setSavedImageIds((previous) => [...previous, message.imageUrl]);

    alert("Your outfit design has been saved successfully! ✨");
  } catch (error) {
    console.error("Save design error:", error);

    alert(
      error.response?.data?.message ||
      "Unable to save your design. Please try again."
    );
  } finally {
    setSavingDesign(false);
  }
};

  return (
    <>
      {/* Floating AI button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-xl transition hover:scale-110 hover:shadow-2xl"
          aria-label="Open AI Fashion Designer"
        >
          <Sparkles size={29} />

          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-green-500" />
        </button>
      )}

      {/* Chat dialog */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[min(650px,calc(100dvh-48px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

          {/* Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-600 to-purple-600 px-4 py-4 text-white">
            <div className="rounded-full bg-white/20 p-2">
              <Bot size={23} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">AI Fashion Designer</h3>
              <p className="text-xs text-pink-100">
                Your personal style assistant
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 transition hover:bg-white/20"
              aria-label="Close chat"
            >
              <X size={21} />
            </button>
          </div>

          {/* Chat messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fffdfc] p-4">

            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={index}
                  className={`flex items-start gap-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="rounded-full bg-purple-100 p-2 text-purple-600">
                      <Bot size={17} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-3 py-3 text-sm leading-6 ${
                      isUser
                        ? "rounded-tr-none bg-pink-600 text-white"
                        : "rounded-tl-none bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {message.content}
                    </p>

                    {/* Generated outfit image */}
                    {message.imageUrl && (
  <div className="mt-3">
    <img
      src={message.imageUrl}
      alt="AI generated outfit design"
      className="w-full rounded-xl border border-gray-200 object-contain"
    />

    <p className="mt-2 text-xs text-gray-500">
      AI-generated design concept. Final details must be
      verified by our boutique tailor.
    </p>

    <button
      type="button"
      onClick={() => saveDesign(message)}
      disabled={
        savingDesign ||
        savedImageIds.includes(message.imageUrl)
      }
      className="mt-3 w-full rounded-full bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {savedImageIds.includes(message.imageUrl)
        ? "✓ Design Saved"
        : savingDesign
          ? "Saving..."
          : "♡ Save This Design"}
    </button>
  </div>
)}
                  </div>

                  {isUser && (
                    <div className="rounded-full bg-pink-100 p-2 text-pink-600">
                      <User size={17} />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-purple-100 p-2 text-purple-600">
                  <Bot size={17} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-3 py-3 text-sm text-gray-600">
                  <LoaderCircle size={15} className="animate-spin" />
                  Thinking...
                </div>
              </div>
            )}

            {generatingImage && (
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-purple-100 p-2 text-purple-600">
                  <Bot size={17} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-purple-50 px-3 py-3 text-sm text-purple-700">
                  <LoaderCircle size={16} className="animate-spin" />
                  Creating your outfit image...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Selected reference image preview */}
          {imagePreview && (
            <div className="border-t border-gray-200 bg-white px-4 pt-3">
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Selected outfit reference"
                  className="h-20 w-20 rounded-lg border object-cover"
                />

                <button
                  type="button"
                  onClick={() => {
                    setSelectedImage(null);
                    setImagePreview("");

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1 text-white"
                  aria-label="Remove image"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )}

          {/* Generate outfit image button */}
          <div className="border-t border-gray-200 bg-white px-3 pt-3">
            <button
              type="button"
              onClick={() => generateOutfitImage()}
              disabled={loading || generatingImage || messages.length < 2}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:from-purple-700 hover:to-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generatingImage ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Generating outfit...
                </>
              ) : (
                <>
                  <ImageIcon size={18} />
                 {hasGeneratedImage ? "Generate Updated Design" : "Generate Outfit Image"}
                  <Sparkles size={16} />
                </>
              )}
            </button>
          </div>

          {/* Message input */}
          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 bg-white p-3"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
              disabled={loading || generatingImage}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading || generatingImage}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-600 hover:bg-purple-200 disabled:opacity-50"
              aria-label="Upload outfit image"
              title="Upload outfit image"
            >
              <Paperclip size={19} />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                imagePreview
                  ? "Ask about this outfit..."
                  : "Ask about your outfit..."
              }
              disabled={loading || generatingImage}
              className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
            />

            <button
              type="submit"
              disabled={
                loading ||
                generatingImage ||
                (!input.trim() && !selectedImage)
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-600 text-white hover:bg-pink-700 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

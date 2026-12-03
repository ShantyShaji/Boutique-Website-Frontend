import { useState, useRef, useEffect } from "react";
import {
  X,
  ArrowUp,
  Sparkles,
  LoaderCircle,
  Paperclip,
  Image as ImageIcon,
  Heart,
  Check,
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

  const [showTeaser, setShowTeaser] = useState(false);

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! Welcome to our boutique. I'm your AI fashion designer. What outfit would you like to create today?",
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, generatingImage, isOpen]);

  // Show a short teaser bubble once per session to draw attention to the chat
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem("aiTeaserDismissed") === "1";
    } catch {
      /* storage unavailable */
    }
    if (isOpen || dismissed) {
      setShowTeaser(false);
      return;
    }
    const timer = setTimeout(() => setShowTeaser(true), 2500);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const dismissTeaser = () => {
    setShowTeaser(false);
    try {
      sessionStorage.setItem("aiTeaserDismissed", "1");
    } catch {
      /* storage unavailable */
    }
  };

  const openChat = () => {
    dismissTeaser();
    setIsOpen(true);
  };

  // Send a message to the AI designer
  const sendMessage = async (e) => {
    e.preventDefault();

    const message =
      input.trim() ||
      (selectedImage
        ? "Please analyze this uploaded outfit image and help me design an outfit inspired by it."
        : "");

    if (!message || loading || generatingImage) return;

    const updatedMessages = [...messages, { role: "user", content: message }];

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

  // Generate a new outfit image using the latest design instructions
  const generateOutfitImage = async () => {
    if (generatingImage || loading) return;

    // Collect all customer requests in chronological order
    const customerRequests = messages
      .filter((item) => item.role === "user" && item.content?.trim())
      .map((item, index) => `${index + 1}. ${item.content}`)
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
            "Here is your updated outfit design preview. You can request more changes or generate another version.",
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

      alert("Your outfit design has been saved successfully!");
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

  const busy = loading || generatingImage;

  const Avatar = () => (
    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#1f3a34] font-serif text-xs text-[#e9d8a6]">
      B
    </span>
  );

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
          {/* Teaser bubble */}
          {showTeaser && (
            <div
              role="status"
              className="relative max-w-[240px] rounded-2xl rounded-br-md border border-stone-200/80 bg-white p-4 pr-9 shadow-xl shadow-[#16201d]/10"
            >
              <button
                type="button"
                onClick={dismissTeaser}
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-[#16201d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
              <p className="text-sm font-medium text-[#16201d]">Can't find the right outfit?</p>
              <p className="mt-1 text-sm leading-relaxed text-stone-500">
                Describe it and our AI designer will sketch it for you.
              </p>
              <button
                type="button"
                onClick={openChat}
                className="mt-3 text-sm font-medium text-[#1f3a34] underline decoration-[#1f3a34]/30 underline-offset-4 transition hover:decoration-[#1f3a34]"
              >
                Start designing
              </button>
            </div>
          )}

          <div className="relative">
            {/* Pulsing halo */}
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-[#1f3a34]/40 motion-reduce:hidden"
            />
            <span
              aria-hidden="true"
              className="absolute -inset-1.5 animate-pulse rounded-full bg-[#e9d8a6]/50 blur-md motion-reduce:hidden"
            />

            <button
              onClick={openChat}
              className="group relative flex items-center gap-2.5 rounded-full bg-[#1f3a34] py-3.5 pl-4 pr-5 text-white shadow-xl shadow-[#1f3a34]/30 transition hover:bg-[#2a4d44] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/30 active:scale-95"
              aria-label="Open AI Fashion Designer"
            >
              <Sparkles size={20} className="text-[#e9d8a6] transition-transform duration-300 group-hover:rotate-12" />
              <span className="text-sm font-medium">Design with AI</span>

              {/* New badge */}
              <span className="absolute -right-1.5 -top-2 rounded-full bg-[#e9d8a6] px-2 py-0.5 text-[10px] font-semibold text-[#1f3a34] shadow ring-2 ring-white">
                New
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Chat dialog */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="AI Fashion Designer"
          className="fixed bottom-4 right-4 z-50 flex h-[min(680px,calc(100dvh-32px))] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-[28px] border border-stone-200/80 bg-white shadow-2xl shadow-[#16201d]/20 sm:bottom-6 sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f3a34] font-serif text-[15px] text-[#e9d8a6]">
              B
            </span>

            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-medium text-[#16201d]">Boutique designer</h3>
              <p className="flex items-center gap-1.5 text-xs text-stone-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Online
              </p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-[#16201d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
              aria-label="Close chat"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fbfbf9] p-4" role="log" aria-live="polite">
            {messages.map((message, index) => {
              const isUser = message.role === "user";
              const saved = savedImageIds.includes(message.imageUrl);

              return (
                <div
                  key={index}
                  className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && <Avatar />}

                  <div
                    className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? "rounded-[20px] rounded-br-md bg-[#1f3a34] text-white"
                        : "rounded-[20px] rounded-bl-md border border-stone-200/80 bg-white text-[#16201d] shadow-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>

                    {/* Generated outfit image */}
                    {message.imageUrl && (
                      <div className="mt-3">
                        <img
                          src={message.imageUrl}
                          alt="AI generated outfit design"
                          className="w-full rounded-2xl bg-[#e6ece7] object-contain"
                        />

                        <p className="mt-2 text-xs leading-relaxed text-stone-500">
                          This is a design concept. Our boutique tailor will check the final details.
                        </p>

                        <button
                          type="button"
                          onClick={() => saveDesign(message)}
                          disabled={savingDesign || saved}
                          className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40 disabled:cursor-not-allowed ${
                            saved
                              ? "bg-[#e6ece7] text-[#1f3a34]"
                              : "border border-[#1f3a34] text-[#1f3a34] hover:bg-[#1f3a34] hover:text-white disabled:opacity-50"
                          }`}
                        >
                          {saved ? (
                            <>
                              <Check size={16} /> Design saved
                            </>
                          ) : savingDesign ? (
                            "Saving…"
                          ) : (
                            <>
                              <Heart size={16} /> Save this design
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-end gap-2">
                <Avatar />
                <div className="flex items-center gap-2 rounded-[20px] rounded-bl-md border border-stone-200/80 bg-white px-4 py-3 text-sm text-stone-500 shadow-sm">
                  <LoaderCircle size={15} className="animate-spin text-[#1f3a34]" />
                  Thinking…
                </div>
              </div>
            )}

            {generatingImage && (
              <div className="flex items-end gap-2">
                <Avatar />
                <div className="flex items-center gap-2 rounded-[20px] rounded-bl-md bg-[#e6ece7] px-4 py-3 text-sm text-[#1f3a34]">
                  <LoaderCircle size={15} className="animate-spin" />
                  Creating your outfit image…
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Selected reference image preview */}
          {imagePreview && (
            <div className="border-t border-stone-100 bg-white px-4 pt-3">
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Selected outfit reference"
                  className="h-20 w-20 rounded-2xl border border-stone-200 object-cover"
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
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#16201d] text-white shadow transition hover:bg-red-600"
                  aria-label="Remove image"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )}

          {/* Generate outfit image */}
          <div className="border-t border-stone-100 bg-white px-4 pt-3">
            <button
              type="button"
              onClick={() => generateOutfitImage()}
              disabled={busy || messages.length < 2}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e9d8a6] px-4 py-3 text-sm font-medium text-[#1f3a34] transition hover:bg-[#f1e3b8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e9d8a6]/40 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {generatingImage ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Generating outfit…
                </>
              ) : (
                <>
                  <ImageIcon size={18} />
                  {hasGeneratedImage ? "Generate updated design" : "Generate outfit image"}
                </>
              )}
            </button>
          </div>

          {/* Message input */}
          <form onSubmit={sendMessage} className="bg-white p-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
              disabled={busy}
            />

            <div className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white p-1.5 shadow-sm transition focus-within:border-[#1f3a34] focus-within:ring-4 focus-within:ring-[#1f3a34]/10">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-[#1f3a34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40 disabled:opacity-50"
                aria-label="Upload outfit image"
                title="Upload outfit image"
              >
                <Paperclip size={19} />
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={imagePreview ? "Ask about this outfit" : "Describe your outfit"}
                aria-label="Message"
                disabled={busy}
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#16201d] placeholder-stone-400 outline-none disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={busy || (!input.trim() && !selectedImage)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1f3a34] text-white transition hover:bg-[#2a4d44] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
                aria-label="Send message"
              >
                <ArrowUp size={20} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
import { useState, useRef, useEffect } from "react";
import { ArrowUp, LoaderCircle } from "lucide-react";
import api from "../services/api";

const suggestions = [
  "A silk saree for a winter wedding",
  "A lehenga in sage and gold",
  "Office kurta set in cotton",
];

export default function AIDesigner() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! Welcome to our boutique. I'm your AI fashion designer. What outfit would you like to create today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    const updatedMessages = [...messages, { role: "user", content: message }];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history = updatedMessages.slice(0, -1).map((item) => ({
        role: item.role,
        content: item.content,
      }));

      const response = await api.post("/ai-designer/chat", {
        message,
        history,
      });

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

  const AssistantAvatar = () => (
    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#1f3a34] font-serif text-sm text-[#e9d8a6]">
      B
    </span>
  );

  return (
    <div className="min-h-screen bg-[#f8f8f5] px-5 py-10 sm:px-8 lg:py-14">
      <div className="mx-auto max-w-3xl">
        {/* Heading */}
        <header>
          <h1 className="font-serif text-4xl tracking-tight text-[#16201d] sm:text-5xl">
            Design your outfit
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-stone-500">
            Describe the fabric, colours and occasion. Our AI designer turns your ideas into a
            concept you can save.
          </p>
        </header>

        {/* Chat container */}
        <div className="mt-8 overflow-hidden rounded-[28px] border border-stone-200/80 bg-white shadow-sm">
          {/* Chat header */}
          <div className="flex items-center gap-3 border-b border-stone-100 px-5 py-4 sm:px-6">
            <AssistantAvatar />
            <div className="min-w-0">
              <h2 className="text-[15px] font-medium text-[#16201d]">Boutique designer</h2>
              <p className="text-sm text-stone-500">Replies in seconds</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#e6ece7] px-3 py-1 text-xs font-medium text-[#1f3a34]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Online
            </span>
          </div>

          {/* Messages */}
          <div
            className="h-[min(520px,calc(100vh-22rem))] min-h-[320px] space-y-5 overflow-y-auto bg-[#fbfbf9] px-5 py-6 sm:px-6"
            role="log"
            aria-live="polite"
          >
            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={index}
                  className={`flex items-end gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && <AssistantAvatar />}

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap px-4 py-3 text-[15px] leading-relaxed ${
                      isUser
                        ? "rounded-[22px] rounded-br-md bg-[#1f3a34] text-white"
                        : "rounded-[22px] rounded-bl-md border border-stone-200/80 bg-white text-[#16201d] shadow-sm"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {/* Suggestions: shown until the first message is sent */}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pl-11">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setInput(s)}
                    className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-600 transition hover:border-[#1f3a34] hover:bg-[#e6ece7] hover:text-[#1f3a34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a34]/40"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex items-end gap-3">
                <AssistantAvatar />
                <div className="flex items-center gap-2 rounded-[22px] rounded-bl-md border border-stone-200/80 bg-white px-4 py-3 text-sm text-stone-500 shadow-sm">
                  <LoaderCircle size={16} className="animate-spin text-[#1f3a34]" />
                  Sketching ideas…
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Message input */}
          <form onSubmit={sendMessage} className="border-t border-stone-100 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 rounded-full border border-stone-200 bg-white p-1.5 pl-5 shadow-sm transition focus-within:border-[#1f3a34] focus-within:ring-4 focus-within:ring-[#1f3a34]/10">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your dream outfit"
                aria-label="Describe your outfit"
                disabled={loading}
                className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[#16201d] placeholder-stone-400 outline-none disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#1f3a34] text-white transition hover:bg-[#2a4d44] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1f3a34]/25 active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
              >
                <ArrowUp size={20} strokeWidth={2} />
              </button>
            </div>
          </form>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-stone-500">
          These outfit suggestions are concepts. Our boutique team checks every design before
          production.
        </p>
      </div>
    </div>
  );
}
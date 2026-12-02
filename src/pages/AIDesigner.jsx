
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, LoaderCircle, Sparkles } from "lucide-react";
import api from "../services/api";

export default function AIDesigner() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! ✨ Welcome to our boutique. I'm your AI Fashion Designer. What outfit would you like to create today?",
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

    const updatedMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const history = updatedMessages
        .slice(0, -1)
        .map((item) => ({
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

  return (
    <div className="min-h-screen bg-[#faf7f5] px-4 py-8">
      <div className="mx-auto max-w-5xl">

        {/* Heading */}
        <div className="mb-6 text-center">
          <div className="mb-3 inline-flex rounded-full bg-pink-100 p-3 text-pink-600">
            <Sparkles size={28} />
          </div>

          <h1 className="text-3xl font-bold text-gray-800">
            AI Fashion Designer
          </h1>

          <p className="mt-2 text-gray-500">
            Share your ideas and let's create your dream outfit.
          </p>
        </div>

        {/* Chat container */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">

          {/* Chat header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-4 text-white">
            <div className="rounded-full bg-white/20 p-2">
              <Bot size={25} />
            </div>

            <div>
              <h2 className="font-semibold">Boutique AI Assistant</h2>
              <p className="text-xs text-pink-100">
                Your personal fashion designer
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2 text-sm">
              <span className="h-2 w-2 rounded-full bg-green-300"></span>
              Online
            </div>
          </div>

          {/* Messages */}
          <div className="h-[480px] space-y-5 overflow-y-auto bg-[#fffdfc] p-5">

            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={index}
                  className={`flex items-start gap-3 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="rounded-full bg-purple-100 p-2 text-purple-600">
                      <Bot size={20} />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      isUser
                        ? "rounded-tr-none bg-pink-600 text-white"
                        : "rounded-tl-none bg-gray-100 text-gray-800"
                    }`}
                  >
                    {message.content}
                  </div>

                  {isUser && (
                    <div className="rounded-full bg-pink-100 p-2 text-pink-600">
                      <User size={20} />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-purple-100 p-2 text-purple-600">
                  <Bot size={20} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl bg-gray-100 px-4 py-3 text-sm text-gray-600">
                  <LoaderCircle size={16} className="animate-spin" />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Message input */}
          <form
            onSubmit={sendMessage}
            className="flex items-center gap-3 border-t border-gray-200 bg-white p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your dream outfit..."
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border border-gray-300 px-5 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100 disabled:bg-gray-100"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center justify-center rounded-full bg-pink-600 p-3 text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-gray-500">
          AI-generated outfit suggestions are concepts. Our boutique team
          will verify the design before production.
        </p>
      </div>
    </div>
  );
}

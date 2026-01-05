"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [sessions, setSessions] = useState<any[]>([]);
  const [showSessions, setShowSessions] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Fetch sessions from backend
  const fetchSessions = async () => {
    setSessionLoading(true);
    try {
      const res = await fetch(
        "https://uxq3x7p4w0.execute-api.eu-north-1.amazonaws.com/sessions"
      );
      if (!res.ok) throw new Error("Failed to fetch sessions");
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch (err) {
      setSessions([]);
    } finally {
      setSessionLoading(false);
    }
  };

  // Fetch all messages for a session and display them
  const loadSessionMessages = async (sid: string) => {
    setSessionLoading(true);
    try {
      const res = await fetch(
        `https://uxq3x7p4w0.execute-api.eu-north-1.amazonaws.com/sessions/${sid}/messages`
      );
      if (!res.ok) throw new Error("Failed to fetch session messages");
      const data = await res.json();
      // Convert backend message format to Message[]
      const loadedMessages = (data.messages || []).map(
        (msg: any, idx: number) => ({
          id: `${sid}-${idx}`,
          role: msg.role,
          content: msg.content,
          timestamp: new Date(), // No timestamp in backend, so use now
        })
      );
      setMessages(loadedMessages);
      setSessionId(sid);
    } catch (err) {
      setMessages([]);
    } finally {
      setSessionLoading(false);
    }
  };

  // Delete a session
  const deleteSession = async (sid: string) => {
    setSessionLoading(true);
    try {
      const res = await fetch(
        `https://uxq3x7p4w0.execute-api.eu-north-1.amazonaws.com/sessions/${sid}`,
        {
          method: "DELETE",
        }
      );
      if (!res.ok) throw new Error("Failed to delete session");
      await fetchSessions();
    } catch (err) {
      // handle error
    } finally {
      setSessionLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch(
        "https://uxq3x7p4w0.execute-api.eu-north-1.amazonaws.com/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: input,
            session_id: sessionId || undefined,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to send message");

      const data = await response.json();

      if (!sessionId) {
        setSessionId(data.session_id);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
      {/* Sidebar for sessions */}
      <aside className="w-72 min-w-[16rem] max-w-xs bg-white/80 border-r border-gray-200 h-screen flex flex-col p-4 shadow-xl">
        <div className="mb-4 flex items-center gap-2">
          <Bot className="w-7 h-7 text-blue-500" />
          <span className="font-bold text-lg text-blue-700">Sessions</span>
        </div>
        <button
          className="mb-4 px-3 py-2 bg-gradient-to-r from-blue-400 to-purple-400 text-white rounded-lg font-semibold shadow hover:from-blue-500 hover:to-purple-500 transition-all"
          onClick={fetchSessions}
          disabled={sessionLoading}
        >
          Refresh
        </button>
        <div className="flex-1 overflow-y-auto">
          {sessionLoading ? (
            <div className="text-blue-400">Loading...</div>
          ) : sessions.length === 0 ? (
            <div className="text-gray-400">No sessions found.</div>
          ) : (
            <ul className="space-y-2">
              {sessions.map((s) => (
                <li
                  key={s.session_id}
                  className={`flex items-center justify-between bg-blue-50 rounded-lg px-3 py-2 group hover:bg-blue-100 transition-all cursor-pointer ${
                    sessionId === s.session_id ? "ring-2 ring-blue-400" : ""
                  }`}
                  onClick={() => loadSessionMessages(s.session_id)}
                >
                  <div className="flex-1 min-w-0">
                    <span className="font-mono text-xs text-blue-900 truncate block max-w-[8rem]">
                      {s.session_id}
                    </span>
                    <span className="ml-1 text-xs text-gray-500">
                      {s.message_count} msgs
                    </span>
                    {s.last_message && (
                      <span className="block text-xs text-gray-700 italic truncate max-w-[10rem]">
                        {s.last_message.slice(0, 40)}
                        {s.last_message.length > 40 ? "..." : ""}
                      </span>
                    )}
                  </div>
                  <button
                    className="ml-2 px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(s.session_id);
                    }}
                    disabled={sessionLoading}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
      {/* Main chat area */}
      <main className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-2xl mx-auto rounded-3xl shadow-2xl backdrop-blur-md bg-white/70 border border-gray-200 flex flex-col h-[80vh] my-8">
          {/* Header */}
          <div className="twin-header-footer-wrapper rounded-t-3xl bg-gradient-to-r from-blue-400/80 to-purple-400/80 p-6 border-b border-gray-200">
            <header>
              <h2 className="text-3xl font-extrabold flex items-center gap-3 text-white drop-shadow-lg">
                <Bot className="w-8 h-8" />
                AI Digital Twin
              </h2>
              <p className="text-base text-blue-50 mt-2 font-medium drop-shadow-sm">
                Your AI course companion
              </p>
            </header>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 mt-12 animate-fade-in">
                <Bot className="w-16 h-16 mx-auto mb-4 text-blue-400/70" />
                <p className="text-lg font-semibold">
                  Hello! I&apos;m your Digital Twin.
                </p>
                <p className="text-base mt-3 text-blue-400/80">
                  Ask me anything about AI deployment!
                </p>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 items-end ${
                  message.role === "user"
                    ? "justify-end flex-row-reverse"
                    : "justify-start"
                } animate-fade-in`}
              >
                {message.role === "assistant" && (
                  <div className="shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center shadow-md">
                      <Bot className="w-6 h-6 text-white" />
                    </div>
                  </div>
                )}

                <div
                  className={`max-w-[70%] rounded-2xl px-5 py-3 shadow-md transition-all duration-200 ${
                    message.role === "user"
                      ? "bg-gradient-to-br from-pink-400 to-purple-400 text-white ml-auto"
                      : "bg-white/90 border border-gray-200 text-gray-800"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-base leading-relaxed">
                    {message.content}
                  </p>
                  <p
                    className={`text-xs mt-2 ${
                      message.role === "user"
                        ? "text-pink-100"
                        : "text-gray-400"
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>

                {message.role === "user" && (
                  <div className="shrink-0">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full flex items-center justify-center shadow-md">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start animate-pulse">
                <div className="shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center shadow-md">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="bg-white/90 border border-gray-200 rounded-2xl px-5 py-3 shadow-md">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 p-6 bg-white/80 rounded-b-3xl">
            <form
              className="flex gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-5 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent text-gray-800 bg-white/90 shadow-sm text-base transition-all duration-200"
                disabled={isLoading}
                autoFocus
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="px-5 py-3 bg-gradient-to-br from-blue-500 to-purple-500 text-white rounded-2xl hover:from-blue-600 hover:to-purple-600 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md"
              >
                <Send className="w-6 h-6" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

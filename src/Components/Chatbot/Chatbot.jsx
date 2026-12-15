import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Send, Bot, MessageSquare, Plus, Trash2, X, RotateCcw, Sparkles } from "lucide-react";
import { getChatbotAnswer } from "../../services/chatbotService";
import PageShell from "../Common/PageShell";
import { CARD } from "../Common/tones";
import MessageContent from "./MessageContent";

const STORAGE_SESSIONS = "chat_sessions";
const STORAGE_ACTIVE = "active_chat_id";

const WELCOME = "Hello! I'm your cybersecurity assistant. How can I help you today?";

const SUGGESTIONS = [
  "How can I spot a phishing email?",
  "What makes a password strong?",
  "What is ransomware and how do I avoid it?",
  "How do I secure my home Wi-Fi?",
];

const now = () => new Date().toISOString();

const newChat = () => ({
  id: `${Date.now()}`,
  title: "New chat",
  messages: [{ role: "bot", content: WELCOME, timestamp: now() }],
  createdAt: now(),
});

const loadSessions = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_SESSIONS));
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    /* corrupted storage: start fresh */
  }
  return [newChat()];
};

const isUntitled = (title) => /^new chat$/i.test(title || "");
const makeTitle = (text) => (text.length > 40 ? `${text.slice(0, 40).trim()}…` : text);
const hasUserMessages = (chat) => chat.messages.some((m) => m.role === "user");

const formatTime = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function ChatList({ sessions, activeId, onSelect, onDelete, onNew }) {
  return (
    <>
      <button
        type="button"
        onClick={onNew}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md font-semibold bg-brand-600 hover:bg-brand-500 transition"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
        New chat
      </button>

      <p className="mt-6 mb-2 px-1 text-xs uppercase tracking-wider text-white/40">Recent chats</p>
      <ul className="flex-1 overflow-y-auto space-y-1 -mx-1 px-1">
        {sessions.map((chat) => {
          const active = chat.id === activeId;
          const last = chat.messages[chat.messages.length - 1];
          return (
            <li key={chat.id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(chat.id)}
                aria-current={active ? "true" : undefined}
                className={`w-full flex items-start gap-3 pl-3 pr-10 py-2.5 rounded-md text-left transition ${
                  active
                    ? "bg-brand-500/15 ring-1 ring-brand-400/40 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <MessageSquare
                  className={`w-4 h-4 mt-0.5 shrink-0 ${active ? "text-brand-300" : "text-white/40"}`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-sm truncate">{chat.title}</span>
                  {last?.timestamp && (
                    <span className="block text-xs text-white/40">{formatTime(last.timestamp)}</span>
                  )}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(chat)}
                aria-label={`Delete chat "${chat.title}"`}
                title="Delete chat"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/40 opacity-70 group-hover:opacity-100 focus:opacity-100 hover:text-red-300 hover:bg-red-500/10 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function Chatbot() {
  const [sessions, setSessions] = useState(loadSessions);
  const [activeId, setActiveId] = useState(() => localStorage.getItem(STORAGE_ACTIVE));
  const [input, setInput] = useState("");
  const [pendingChatId, setPendingChatId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Fall back to the newest chat if the saved id no longer exists.
  const activeChat = sessions.find((c) => c.id === activeId) ?? sessions[0] ?? null;
  const messages = activeChat?.messages ?? [];
  const loading = pendingChatId !== null;
  const typing = Boolean(activeChat) && pendingChatId === activeChat.id;
  const showSuggestions = Boolean(activeChat) && !hasUserMessages(activeChat) && !typing;

  useEffect(() => {
    localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(sessions));
    localStorage.setItem(STORAGE_ACTIVE, activeChat?.id || "");
  }, [sessions, activeChat?.id]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, typing, activeChat?.id]);

  // Grow the composer with its content, up to a limit.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const updateChat = (id, fn) => setSessions((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));

  const selectChat = (id) => {
    setActiveId(id);
    setDrawerOpen(false);
  };

  const startNewChat = () => {
    // Reuse an untouched chat instead of piling up empty ones.
    const empty = sessions.find((c) => !hasUserMessages(c));
    if (empty) {
      setActiveId(empty.id);
    } else {
      const chat = newChat();
      setSessions((prev) => [chat, ...prev]);
      setActiveId(chat.id);
    }
    setDrawerOpen(false);
    inputRef.current?.focus();
  };

  const deleteChat = (chat) => {
    if (hasUserMessages(chat) && !window.confirm(`Delete "${chat.title}"? This can't be undone.`)) return;
    setSessions((prev) => prev.filter((c) => c.id !== chat.id));
    if (activeChat?.id === chat.id) setActiveId(null);
  };

  const sendMessage = async (raw, { retry = false } = {}) => {
    const text = raw.trim();
    if (!text || loading) return;

    let chatId = activeChat?.id;
    if (!chatId) {
      const chat = newChat();
      setSessions((prev) => [chat, ...prev]);
      setActiveId(chat.id);
      chatId = chat.id;
    }

    if (!retry) setInput("");
    setPendingChatId(chatId);
    updateChat(chatId, (c) => ({
      ...c,
      title: isUntitled(c.title) ? makeTitle(text) : c.title,
      messages: retry
        ? c.messages.filter((m) => !m.isError)
        : [...c.messages, { role: "user", content: text, timestamp: now() }],
    }));

    try {
      const response = await getChatbotAnswer(text);
      const reply = response.data?.response || "I couldn't process your request.";
      // Replies go to the chat they were asked in, even if the user switched chats meanwhile.
      updateChat(chatId, (c) => ({
        ...c,
        messages: [...c.messages, { role: "bot", content: reply, timestamp: now() }],
      }));
    } catch {
      updateChat(chatId, (c) => ({
        ...c,
        messages: [
          ...c.messages,
          {
            role: "bot",
            content: "I couldn't reach the assistant just now. Check your connection and try again.",
            isError: true,
            retryText: text,
            timestamp: now(),
          },
        ],
      }));
    } finally {
      setPendingChatId(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const listProps = {
    sessions,
    activeId: activeChat?.id,
    onSelect: selectChat,
    onDelete: deleteChat,
    onNew: startNewChat,
  };

  return (
    <PageShell>
      <div className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 pb-4 h-[calc(100dvh-68px)] flex gap-4">
        {/* ===== Sidebar (tablet & desktop) ===== */}
        <aside className={`${CARD} hidden md:flex w-72 shrink-0 flex-col p-4`} aria-label="Chats">
          <ChatList {...listProps} />
        </aside>

        {/* ===== Chat ===== */}
        <section className={`${CARD} flex-1 min-w-0 flex flex-col overflow-hidden`}>
          <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-md bg-brand-600 flex items-center justify-center">
                <Bot className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-semibold text-base sm:text-lg tracking-tight leading-tight">Cybersecurity Assistant</h1>
                <p className="text-xs text-white/50 truncate">
                  Ask about phishing, malware, passwords and more
                </p>
              </div>
            </div>
            <div className="flex gap-2 md:hidden">
              <button
                type="button"
                onClick={startNewChat}
                aria-label="New chat"
                className="p-2.5 rounded-md bg-white/5 border border-white/10 text-white/80 hover:bg-white/10"
              >
                <Plus className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Show chats"
                className="p-2.5 rounded-md bg-white/5 border border-white/10 text-white/80 hover:bg-white/10"
              >
                <MessageSquare className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5"
          >
            {!activeChat && (
              <div className="h-full flex flex-col items-center justify-center text-center text-white/60">
                <MessageSquare className="w-10 h-10 text-brand-300 mb-3" aria-hidden="true" />
                <p>No chats yet. Ask a question below to start one.</p>
              </div>
            )}

            {messages.map((msg, i) => {
              const fromUser = msg.role === "user";
              return (
                <motion.div
                  key={`${activeChat.id}-${i}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${fromUser ? "justify-end" : "justify-start"}`}
                >
                  {!fromUser && (
                    <div className="w-8 h-8 shrink-0 rounded-lg bg-brand-500/15 border border-brand-500/30 text-brand-300 flex items-center justify-center">
                      <Bot className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}
                  <div className={`max-w-[85%] sm:max-w-[75%] flex flex-col ${fromUser ? "items-end" : "items-start"}`}>
                    <div
                      className={`px-4 py-3 rounded-lg text-sm sm:text-[0.95rem] ${
                        fromUser
                          ? "bg-brand-600 text-white rounded-tr-md whitespace-pre-wrap break-words"
                          : msg.isError
                          ? "bg-red-500/10 border border-red-500/40 text-red-100 rounded-tl-md"
                          : "bg-ink-800 border border-white/10 text-white/90 rounded-tl-md"
                      }`}
                    >
                      {fromUser ? msg.content : <MessageContent text={msg.content} />}
                      {msg.isError && msg.retryText && (
                        <button
                          type="button"
                          onClick={() => sendMessage(msg.retryText, { retry: true })}
                          disabled={loading}
                          className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-400/40 text-xs font-semibold text-red-100 hover:bg-red-500/20 disabled:opacity-50"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          Try again
                        </button>
                      )}
                    </div>
                    {msg.timestamp && (
                      <time dateTime={msg.timestamp} className="text-[11px] text-white/35 mt-1 px-1">
                        {formatTime(msg.timestamp)}
                      </time>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {showSuggestions && (
              <div className="pl-11">
                <p className="flex items-center gap-1.5 text-xs text-white/45 mb-2">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Try asking
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      disabled={loading}
                      className="text-left px-3.5 py-2.5 rounded-md border border-white/10 bg-white/5 text-sm text-white/80 hover:border-brand-500/50 hover:bg-brand-500/10 hover:text-white transition disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {typing && (
              <div className="flex gap-3" aria-label="Assistant is typing">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-brand-500/15 border border-brand-500/30 text-brand-300 flex items-center justify-center">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="px-4 py-3.5 rounded-lg rounded-tl-md bg-ink-800 border border-white/10 flex gap-1.5">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="w-2 h-2 rounded-full bg-brand-300/80 animate-bounce"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Composer */}
          <form onSubmit={handleSubmit} className="border-t border-white/10 p-3 sm:p-4">
            <div className="flex items-end gap-2 rounded-lg bg-ink-950 border border-white/15 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-400/30 transition p-2">
              <label htmlFor="chat-input" className="sr-only">
                Message the assistant
              </label>
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me about cybersecurity…"
                className="flex-1 resize-none bg-transparent px-2 py-2 text-white placeholder-white/35 focus:outline-none max-h-40"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="shrink-0 p-3 rounded-md text-white bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-white/35 flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span>The assistant can make mistakes. Don&apos;t share passwords or personal data.</span>
              <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line</span>
            </p>
          </form>
        </section>
      </div>

      {/* ===== Chats drawer (mobile) — portalled so it sits above the fixed navbar ===== */}
      {createPortal(
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[10000] md:hidden text-white" role="dialog" aria-modal="true" aria-label="Chats">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="absolute inset-y-0 left-0 w-[85vw] max-w-xs bg-[#071018] border-r border-brand-500/20 p-4 flex flex-col"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-semibold text-lg">Chats</h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close chats"
                  className="p-2 rounded-lg text-white/70 hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ChatList {...listProps} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
        document.body
      )}
    </PageShell>
  );
}

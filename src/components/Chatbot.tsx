import {AnimatePresence, motion} from 'framer-motion';
import {
  ArrowUp,
  MessageSquare,
  RotateCcw,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {PROFILE, SUGGESTED_CHAT_PROMPTS} from '../data/portfolio';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: `Hi! I'm the portfolio assistant for ${PROFILE.name}. Ask me anything about his GenAI, RAG, Agentic AI projects, technical stack, or how to get in touch.`,
};

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeModel, setActiveModel] = useState('openai/gpt-oss-120b');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({behavior: 'smooth'});
      inputRef.current?.focus();
    }
  }, [open, messages, loading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((msg) => !msg.isError && msg.id !== 'welcome')
        .map((msg) => ({role: msg.role, content: msg.content}));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({messages: apiMessages}),
      });

      const data = (await response.json()) as {
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content:
              data.error ??
              'The assistant is temporarily unavailable. You can reach Md Arif Raza at mdarifcse2025@gmail.com.',
            isError: true,
          },
        ]);
        return;
      }

      if (data.model) {
        setActiveModel(data.model);
      }

      const replyText = data.reply;
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: replyText,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Network error while connecting to the assistant. Please try again shortly.',
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <div className="fixed right-5 bottom-5 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Portfolio AI Assistant"
            initial={{opacity: 0, y: 16, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.96}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="glass-surface mb-3 flex h-[min(32rem,calc(100vh-7rem))] w-[min(23.5rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl shadow-[0_24px_70px_-18px_rgba(2,6,23,0.9)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-400/15 bg-navy-950/80 px-4 py-3.5">
              <div>
                <h3 className="font-display text-sm font-semibold text-white">
                  Ask about {PROFILE.shortName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Powered by Groq · {activeModel}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset conversation"
                  title="Reset conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800/70 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-cyan-400 text-slate-950 font-medium'
                        : msg.isError
                          ? 'rounded-bl-sm border border-amber-400/30 bg-amber-950/35 text-amber-100'
                          : 'rounded-bl-sm border border-slate-400/15 bg-navy-900/90 text-slate-200'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {showSuggestions && (
                <div className="space-y-2 pt-2">
                  <p className="text-[11px] font-medium text-slate-400">
                    Suggested questions
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {SUGGESTED_CHAT_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-lg border border-slate-400/15 bg-navy-950/60 px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-400/15 bg-navy-900/90 px-4 py-3 text-xs text-slate-400">
                    <span>Thinking</span>
                    <span className="inline-flex gap-1">
                      <span className="h-1 w-1 rounded-full bg-cyan-400 opacity-80" />
                      <span className="h-1 w-1 rounded-full bg-cyan-400 opacity-60" />
                      <span className="h-1 w-1 rounded-full bg-cyan-400 opacity-40" />
                    </span>
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-slate-400/15 bg-navy-950/80 p-3"
            >
              <div className="flex items-center gap-2 rounded-xl border border-slate-400/20 bg-navy-900/80 px-3 py-1.5 focus-within:border-cyan-400">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1500}
                  placeholder="Ask about projects, skills, contact..."
                  className="w-full bg-transparent py-1.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-slate-950 transition-colors hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        type="button"
        whileHover={{scale: 1.03}}
        whileTap={{scale: 0.97}}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={open}
        className="ml-auto flex h-13 items-center gap-2.5 rounded-full border border-cyan-300/35 bg-gradient-to-r from-cyan-400 to-sky-400 px-5 text-sm font-semibold text-slate-950 shadow-[0_14px_38px_-10px_rgba(34,211,238,0.65)] transition-colors hover:from-cyan-300 hover:to-sky-300"
      >
        {open ? (
          <>
            <X className="h-4.5 w-4.5" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4.5 w-4.5" />
            <span>Ask AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}

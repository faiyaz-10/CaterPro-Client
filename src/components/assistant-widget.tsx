'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

type Message = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
  'Wedding menu for 150 guests',
  'Corporate catering under ৳900',
  'Family dinner suggestions',
];

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I’m CaterPro Assistant. Tell me about your event, guest count, or per-person budget and I’ll help you explore packages from our live catalogue.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { data: session } = authClient.useSession();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function send(override?: string) {
    const text = (override ?? input).trim();
    if (!text || loading) return;
    if (!session?.user) {
      toast.info('Please sign in to chat with CaterPro Assistant.');
      return;
    }
    const next = [...messages, { role: 'user' as const, content: text }];
    setMessages(next);
    if (!override) setInput('');
    setLoading(true);
    try {
      const result = await api<{ reply: string }>('/assistant', {
        method: 'POST',
        auth: true,
        body: { message: text, history: messages.slice(-6) },
      });
      setMessages((current) => [...current, { role: 'assistant', content: result.reply }]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content:
            error instanceof Error
              ? error.message
              : 'I could not connect right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60]">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="CaterPro Assistant"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[min(540px,74vh)] w-[min(380px,calc(100vw-28px))] flex-col overflow-hidden rounded-3xl border border-neutralwarm bg-white shadow-elevated"
          >
            <header className="flex items-center justify-between bg-[#143328] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#B85D3B] text-white shadow-md">
                  <Bot size={19} />
                  <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#143328] bg-[#34D399]" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-xl font-semibold leading-none text-white">
                    CaterPro Assistant
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#CBE0D4]">
                    Live event &amp; menu guidance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close CaterPro Assistant"
                className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X size={16} />
              </button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8F6F1] p-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-xs leading-5 ${
                      message.role === 'user'
                        ? 'rounded-br-sm bg-[#143328] text-white'
                        : 'rounded-bl-sm border border-[#DFDDD5] bg-white text-[#1C211E] shadow-xs'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="pt-1">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#6A716C]">
                    Quick questions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTIONS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void send(prompt)}
                        className="rounded-full border border-[#DFDDD5] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1C211E] transition hover:border-[#143328] hover:text-[#143328]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-mutedcopy" aria-live="polite">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-terracotta" />
                  </span>
                  Checking catalogue packages…
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
              className="flex gap-2 border-t border-neutralwarm bg-white p-3"
            >
              <input
                aria-label="Message CaterPro Assistant"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your event or budget…"
                className="field !min-h-[42px] !rounded-full !bg-ivory !text-xs"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#B85D3B] text-white transition hover:bg-[#143328] disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Close CaterPro Assistant' : 'Open CaterPro Assistant'}
        whileHover={{ y: -3, scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={() => setOpen((prev) => !prev)}
        className="group relative ml-auto flex items-center gap-3 rounded-full border border-white/20 bg-[#143328] py-2 pl-2 pr-5 text-left text-white shadow-[0_16px_38px_-10px_rgba(20,51,40,0.52),0_0_0_1px_rgba(184,93,59,0.2)] transition-all duration-300 hover:border-[#E3A78B]/70 hover:bg-[#1B4234] hover:shadow-[0_22px_46px_-10px_rgba(20,51,40,0.6),0_0_0_4px_rgba(184,93,59,0.16)]"
      >
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#B85D3B] text-white shadow-[0_4px_12px_rgba(184,93,59,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:bg-[#C96943]">
          {open ? <X size={18} strokeWidth={2.2} /> : <MessageCircle size={18} strokeWidth={2.2} />}
          {!open && (
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34D399] opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#143328] bg-[#34D399]" />
            </span>
          )}
        </span>

        <span className="flex flex-col leading-tight">
          <span className="text-[13px] font-bold tracking-[-0.01em] text-white">
            CaterPro Assistant
          </span>
          <span className="mt-0.5 text-[10.5px] font-medium text-[#D2E4D9]">
            {open ? 'Tap to minimize' : 'Ask menus & pricing'}
          </span>
        </span>
      </motion.button>
    </div>
  );
}

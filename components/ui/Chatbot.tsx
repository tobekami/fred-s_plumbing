"use client";

import { useState, useEffect, useRef } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

/**
 * Chatbot component powered by OpenAI via /api/chat.
 * Shares the same system prompt and business knowledge as the Vapi voice agent.
 * Captures leads (name + phone) and triggers Twilio WhatsApp dispatch.
 */
export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [apiHistory, setApiHistory] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [showUnread, setShowUnread] = useState(false);
  // Tracks whether Twilio dispatch has fired this session (server owns the logic)
  const [twilioFired, setTwilioFired] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Show unread badge after a short delay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen && messages.length === 0) setShowUnread(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [isOpen, messages.length]);

  // Scroll to bottom whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, isOpen]);

  const toggleChat = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    setShowUnread(false);

    if (newState && messages.length === 0) {
      setMessages([{
        role: "bot",
        text: "Hi! I'm Fred's virtual assistant 👋 How can I help you today? You can ask about our services, pricing, availability, or book a visit."
      }]);
    }

    if (newState) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  };

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text) return;

    setInputValue("");

    // Add user message to UI
    setMessages(prev => [...prev, { role: "user", text }]);

    // Build updated API history
    const newApiHistory: Message[] = [...apiHistory, { role: "user", content: text }];
    setApiHistory(newApiHistory);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newApiHistory,
          twilioFired,
        }),
      });

      if (!res.ok) throw new Error("API error");

      const data = await res.json() as { reply: string; twilioFired: boolean; detectedName: string | null };
      const botReply = data.reply;

      // Sync Twilio dispatch state from server
      if (data.twilioFired && !twilioFired) {
        setTwilioFired(true);
        setLeadCaptured(true);
      }

      setMessages(prev => [...prev, { role: "bot", text: botReply }]);
      setApiHistory(prev => [...prev, { role: "assistant", content: botReply }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "bot",
        text: "Sorry, I'm having trouble connecting right now. Please call us directly at (555) 000-1234 — we're happy to help!"
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="fixed bottom-7 right-7 z-[200]">
      <div
        className={`absolute bottom-[70px] right-0 w-[340px] bg-[oklch(0.16_0.055_243)] border border-brand-white/10 rounded-[20px] overflow-hidden shadow-[0_8px_40px_oklch(0.08_0.03_245/0.7)] flex flex-col max-h-[480px] transition-all duration-250 ${isOpen ? "opacity-100 translate-y-0 scale-100 pointer-events-auto" : "opacity-0 translate-y-4 scale-95 pointer-events-none"}`}
      >
        {/* Header */}
        <div className="bg-blue px-[18px] py-[14px] flex items-center gap-[10px]">
          <div className="w-8 h-8 rounded-full bg-brand-white/20 flex items-center justify-center text-[16px]">🔧</div>
          <div className="flex-1">
            <div className="text-[14px] font-medium text-white">Fred&apos;s Assistant</div>
            <div className="text-[11px] text-brand-white/65">Powered by AI · Replies instantly</div>
          </div>
          {leadCaptured && (
            <div className="text-[10px] bg-green-500/20 text-green-400 border border-green-500/30 rounded-full px-2 py-0.5">
              Lead ✓
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[300px]">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[82%] px-[14px] py-[10px] rounded-[14px] text-[13.5px] leading-relaxed ${
                msg.role === "bot"
                  ? "bg-blue-mid rounded-bl-sm self-start text-brand-white/90"
                  : "bg-blue rounded-br-sm self-end text-white"
              }`}
            >
              {msg.text}
            </div>
          ))}
          {isTyping && (
            <div className="bg-blue-mid rounded-[14px] rounded-bl-sm self-start px-4 py-3">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-white/40 animate-bounce-typing" style={{ animationDelay: "0s" }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-brand-white/40 animate-bounce-typing" style={{ animationDelay: "0.2s" }}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-brand-white/40 animate-bounce-typing" style={{ animationDelay: "0.4s" }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 px-[14px] py-3 border-t border-brand-white/10 bg-[oklch(0.14_0.048_244)]">
          <input
            ref={inputRef}
            className="flex-1 bg-[oklch(0.20_0.07_241)] border border-brand-white/10 rounded-full py-[9px] px-4 text-white font-dm text-[13px] outline-none transition-colors focus:border-blue/50 placeholder:text-brand-white/30"
            type="text"
            placeholder="Ask about our services…"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            className="w-[34px] h-[34px] rounded-full bg-blue hover:bg-blue-lt transition-colors border-none cursor-pointer flex items-center justify-center shrink-0 self-center text-white"
            onClick={handleSend}
          >
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4">
              <path d="M14 8L2 2l2.5 6L2 14l12-6z" fill="currentColor"></path>
            </svg>
          </button>
        </div>
      </div>

      {/* FAB Toggle */}
      <button
        className="w-14 h-14 rounded-full bg-blue hover:bg-blue-lt text-white border-none cursor-pointer flex items-center justify-center shadow-[0_4px_24px_oklch(0.52_0.20_235/0.45)] transition-all duration-200 hover:scale-[1.08]"
        onClick={toggleChat}
        title="Chat with us"
      >
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
          <path d="M20 2H4C2.9 2 2 2.9 2 4v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="currentColor"></path>
        </svg>
      </button>

      {showUnread && !isOpen && (
        <div className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-[#9e3819] rounded-full text-[10px] font-semibold flex items-center justify-center text-white">
          1
        </div>
      )}
    </div>
  );
}

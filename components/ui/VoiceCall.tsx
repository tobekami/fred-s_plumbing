"use client";

import { useState, useEffect, useRef } from "react";
import Vapi from "@vapi-ai/web";
import { vapiAssistantConfig } from "@/src/lib/aiConfig";

/**
 * Mobile-first voice call floating action button and lead capture modal.
 * Acts as the UI Gate before initializing the WebRTC Vapi session.
 */
export default function VoiceCall() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);

  // Vapi call states
  const [callState, setCallState] = useState<"idle" | "loading" | "active">("idle");
  const [volumeLevel, setVolumeLevel] = useState(0); // Optional: For visualizer
  const vapiRef = useRef<Vapi | null>(null);

  useEffect(() => {
    // 1. Instantiate Vapi with the Public Key
    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "your-public-key-here");
    vapiRef.current = vapi;

    // 2. Set up event listeners
    vapi.on("call-start", () => {
      setCallState("active");
      setIsCapturing(false);
      setIsModalOpen(false); // Close modal when successfully connected
    });

    vapi.on("call-end", () => {
      setCallState("idle");
      setIsCapturing(false);
      setVolumeLevel(0);
    });

    vapi.on("volume-level", (level: number) => {
      setVolumeLevel(level); // Values between 0 and 1
    });

    vapi.on("error", (e: unknown) => {
      console.error(e);
      setCallState("idle");
      setIsCapturing(false);
    });

    // Cleanup on unmount
    return () => {
      vapi.stop();
      vapiRef.current = null;
    };
  }, []);

  const toggleModal = () => {
    if (callState === "active") {
      // If active, clicking the FAB directly ends the call
      vapiRef.current?.stop();
    } else {
      setIsModalOpen(!isModalOpen);
    }
  };

  const handleStartCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    
    setIsCapturing(true);
    setCallState("loading");

    try {
      // PATH B: Server-Driven Architecture
      // We pass the entire JSON assistant schema from our local codebase.
      // We inject the user's details as variables so they correctly map to {{userName}} in the system prompt.
      const dynamicAssistant = {
        ...vapiAssistantConfig,
        serverUrl: window.location.origin + "/api/vapi/webhook", // Dynamically set the webhook to our current host
      };

      // @ts-expect-error - Vapi SDK enforces strict string literals ('system' | 'user') that clash with TS inference
      await vapiRef.current?.start(dynamicAssistant, {
        variableValues: {
          userName: name,
          userPhone: phone
        }
      });
      console.log(`Lead Captured: Name: ${name}, Phone: ${phone}. Initializing dynamic Vapi Assistant.`);
    } catch (err) {
      console.error("Failed to start Vapi WebRTC session:", err);
      setIsCapturing(false);
      setCallState("idle");
    }
  };

  return (
    <>
      <div className="fixed bottom-7 right-[90px] z-[200]">
        <button
          onClick={toggleModal}
          className={`w-14 h-14 rounded-full border-none cursor-pointer flex items-center justify-center shadow-[0_4px_24px_oklch(0.52_0.20_235/0.45)] transition-all duration-200 hover:scale-[1.08] text-white ${
            callState === "active" ? "bg-red-500 animate-pulse" : "bg-blue hover:bg-blue-lt"
          }`}
          title={callState === "active" ? "End call" : "Talk to AI"}
        >
          {callState === "active" ? (
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z" fill="currentColor"/>
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.01 15.38C18.78 15.38 17.59 15.18 16.48 14.82C16.13 14.7 15.74 14.79 15.47 15.06L13.9 17.03C11.07 15.68 8.42 13.13 7.01 10.2L8.96 8.54C9.23 8.26 9.31 7.87 9.2 7.52C8.83 6.41 8.64 5.22 8.64 3.99C8.64 3.45 8.19 3 7.65 3H4.19C3.65 3 3 3.24 3 3.99C3 13.28 10.73 21 20.01 21C20.72 21 21 20.37 21 19.82V16.37C21 15.83 20.55 15.38 20.01 15.38Z" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>

      {/* Voice Call Lead Capture Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm transition-opacity">
          <div className="bg-[oklch(0.16_0.055_243)] w-full max-w-md rounded-2xl shadow-2xl border border-brand-white/10 overflow-hidden text-center transform transition-all scale-100 opacity-100">
            <div className="bg-blue px-6 py-5">
              <h3 className="text-xl font-medium text-white mb-1">Talk to Fred&apos;s AI</h3>
              <p className="text-[13px] text-white/80">
                You&apos;re about to start a live voice call with our AI assistant. Please provide your details before we connect.
              </p>
            </div>
            
            <form onSubmit={handleStartCall} className="p-6 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/60 font-medium">Your Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  placeholder="Jane Smith"
                  className="bg-[oklch(0.20_0.07_241)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full focus:border-blue/60"
                />
              </div>

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-[11px] tracking-[0.12em] uppercase text-brand-white/60 font-medium">Phone Number</label>
                <input 
                  type="tel" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  required
                  placeholder="(555) 000-0000"
                  className="bg-[oklch(0.20_0.07_241)] border border-brand-white/10 rounded-[10px] px-4 py-3 text-white font-dm text-[14px] font-light outline-none transition-colors w-full focus:border-blue/60"
                />
              </div>

              <div className="flex gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-[oklch(0.20_0.07_241)] border border-brand-white/10 rounded-full text-white font-medium hover:bg-[oklch(0.24_0.08_238)] transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isCapturing}
                  className="flex-1 py-3 bg-blue hover:bg-blue-lt border-none rounded-full text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCapturing ? "Connecting..." : "Start Call"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

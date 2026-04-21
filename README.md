# Fred's Plumbing — Autonomous AI Lead Capture System

A production-ready, highly-responsive landing page and AI communication hub built for a local service business. This project demonstrates how modern AI can completely automate customer intake, scheduling inquiries, and lead dispatch, transforming a static website into a 24/7 autonomous receptionist.

## 🎯 The Business Problem

Local service businesses (like plumbing, HVAC, and electrical) rely heavily on immediate lead response. If a customer has a burst pipe at 2 AM or wants a quote while the owner is on a job, a missed call often means a lost customer. Traditional contact forms are slow, and navigating complex phone trees frustrates users.

## 💡 The Solution

Fred's Plumbing solves this by integrating a unified, dual-channel AI "Brain" directly into a premium, high-conversion landing page. 

Whether the customer prefers to type or speak, they get immediate, context-aware assistance. The AI handles the initial conversation, qualifies the lead, checks the calendar, and automatically pages the business owner via WhatsApp with a clean, structured summary of the job.

## ✨ Core Deliverables & Job Features

### 1. Unified "Brain" Architecture
Both the Voice Agent and the Text Chatbot are powered by a centralized configuration. This ensures the AI's persona, business knowledge (pricing, services), and available tools remain perfectly synced regardless of how the user interacts.

### 2. Live WebRTC Voice Agent (Powered by Vapi)
A floating action button allows users to initiate a live voice call directly from their browser.
*   **Dynamic Context Injection:** The user's name and phone number are captured upfront and injected into the AI's system prompt dynamically, allowing the agent to greet them by name.
*   **Server-Side Webhooks:** Call data and tool requests are handled securely on the server, not in the browser.

### 3. Intelligent Text Chatbot (Powered by Gemini 1.5 Flash)
A fully integrated, conversational text bot that acts as a friendly receptionist.
*   **Native Tool Calling:** The chatbot can autonomously decide when to call backend tools (e.g., checking calendar availability) based on the user's intent.
*   **LLM-Powered Lead Extraction:** Instead of relying on brittle Regex to capture names and phone numbers, a secondary, deterministic LLM call (`temperature: 0`) silently analyzes the conversation history to extract structured JSON data.

### 4. Dual-Channel WhatsApp Dispatch (Powered by Twilio)
Once a conversation concludes—or sufficient lead data is gathered—the system executes a server-side webhook to Twilio:
*   **Owner Alert:** Fred receives a structured WhatsApp message detailing the lead (Name, Phone, Issue Summary). For voice calls, Gemini summarizes the raw call transcript into a digestible report before sending.
*   **Customer Confirmation:** The customer receives an automated WhatsApp text confirming their request is in the queue.

### 5. Premium "Beehome" Inspired UI/UX
The site features a high-end, editorial aesthetic designed to build instant trust.
*   Smooth scroll reveals and floating masonry gallery layouts.
*   Generous border radii, ghost-style pill buttons, and dynamic hero overlays.
*   Fully responsive, ensuring the massive buttons and interactive elements scale gracefully to mobile devices.

---

## 🛠️ Technology Stack

*   **Frontend & API:** Next.js (App Router), React, Tailwind CSS
*   **Voice Engine:** Vapi (`@vapi-ai/web`)
*   **Language Models:** Google Gemini (`@google/genai`)
*   **Communications:** Twilio WhatsApp API

---

## ⚙️ Local Development Setup

*This section is for developers wishing to run or contribute to the project.*

1.  **Environment Variables:** Create a `.env.local` file with:
    ```env
    NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key
    GOOGLE_API_KEY=your_google_ai_studio_key
    TWILIO_ACCOUNT_SID=your_twilio_account_sid
    TWILIO_AUTH_TOKEN=your_twilio_auth_token
    TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
    OWNER_WHATSAPP_NUMBER=whatsapp:+your_personal_number
    ```

2.  **Install & Run:**
    ```bash
    npm install
    npm run dev
    ```

3.  **Local Webhook Testing (Crucial):**
    Because Vapi's servers must reach your local `/api/vapi/webhook` endpoint during voice calls, you must run an ngrok tunnel.
    ```bash
    ngrok http 3000
    ```
    *Access the site via your `https://xyz.ngrok-free.dev` URL, not localhost, to ensure the frontend passes the correct public URL to Vapi.*

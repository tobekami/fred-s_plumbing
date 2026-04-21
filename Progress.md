# Fred's Plumbing - Next.js Conversion Progress

## Project Goals
Convert the monolithic HTML template into a production-grade, responsive Next.js App Router application.

## 🛠 Progress Tracker

- [x] Analyze the initial `Freds Plumbing.html` structure.
- [x] Propose component tree for Next.js modularity.
- [x] Receive approval for the proposed architecture.
- [x] Initialize Next.js project and configure Tailwind CSS palette.
- [x] Create UI placeholder SVGs as React Components.
- [x] Build global layout components (`<NavBar />`, `<Footer />`).
- [x] Build page sections (`<Hero />`, `<BrandName />`, `<ServicesGrid />`, `<Reviews />`, `<Gallery />`).
- [x] Build interactive components (`<ContactForm />`, `<Chatbot />`) with error handling.
- [x] Add Intersection Observer logic for scroll animations.
- [x] Scaffold unit tests for core components.
- [x] Final overall review and testing.

***
*Status: Phase 1 Conversion complete! Moving to Phase 2.*

---

## 🛠 Phase 2: AI & Communications Integration Tracker (Vapi + Twilio)

**Domain 1: WebRTC Voice & Lead Capture Flow (Vapi)**
- [x] Create UI Gate / Modal for initial lead capture (Name/Phone).
- [x] Implement `@vapi-ai/web` SDK for WebRTC connection.
- [x] Build Active Call Interface (timer, muting, visualizer).
- [x] Set up post-call webhook to Twilio for WhatsApp/SMS summaries.

**Domain 2: Text-Based Chatbot Flow (LLM API)**
- [ ] Refactor `Chatbot.tsx` to handle dynamic LLM integration.
- [ ] Build intent parser (General QA vs Booking).
- [ ] Implement conversational form validation (extracting phone/name).
- [ ] Set up post-chat dispatch to Twilio if lead details were gathered.

**Domain 2.5: Shared AI Tools & Knowledge Base (Vapi & Chatbot)**
- [x] Build centralized Knowledge Base (FAQ, Business Hours, Service Areas).
- [x] Develop standard Appointment Setting/Booking Tool function call.
- [ ] Develop Estimated Quote Calculator Tool function call based on service types.
- [x] Inject shared system prompts and tools array into both Vapi context and Chatbot LLM calls.

**Domain 3: Asynchronous Contact Form Flow (Next.js API & Twilio)**
- [ ] Enhance `ContactForm.tsx` with rigorous client-side validation.
- [ ] Create `app/api/contact/route.ts` Next.js serverless route.
- [ ] Implement `twilio` logic for dual-dispatch (Owner SMS / User Confirmation).
- [ ] Refine loading, error, and success state UI feedback.

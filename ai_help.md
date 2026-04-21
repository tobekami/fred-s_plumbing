# Integration Architecture: Fred's Plumbing (Vapi + Twilio)

## 1. Architectural Context & Integration Strategy
The goal of this integration is to build a highly responsive, AI-assisted lead capture system for Fred's Plumbing. The architecture relies on strict domain isolation between the synchronous voice layer and the asynchronous notification bus.

### Core Technologies
* **Vapi (The Synchronous Voice Layer):** Dedicated exclusively to handling real-time WebRTC voice sessions. It acts as the conversational brain during live calls.
* **Twilio (The Asynchronous Notification Bus):** Acts as the underlying routing engine for all post-interaction communications. It is responsible for dispatching WhatsApp/SMS summaries to the customer and structured lead payloads to the business owner.
* **Next.js App Router (The UI Gatekeeper):** Manages the frontend interface, ensuring high-intent lead capture (Name, Phone Number) *before* expensive AI compute is initialized or notifications are dispatched.

### Lead Capture Philosophy
To guarantee data integrity and minimize junk interactions, the system utilizes explicit UI gates for WebRTC voice calls and forms, while utilizing conversational extraction for the text-based chatbot.

---

## 2. Modular Routing Trees

The following JSON structures map out the isolated user journeys from the genesis stage. Use these to scaffold the foundational components, state management, and API routes.

### Domain 1: WebRTC Voice & Lead Capture Flow (Vapi)
This flow handles the browser-based voice assistant. It requires a hard UI gate to capture the phone number before instantiating the microphone connection.

```json
{
  "domain": "WebRTC Voice & Lead Capture Flow",
  "actors": [
    "Standard User",
    "Vapi Voice AI",
    "Twilio Messaging Service"
  ],
  "routing_tree": {
    "EntryPoint": {
      "screen": "Core Discovery Flow (Home, Services, etc.)(Global Persistent Button)",
      "action": "User clicks Phone floating action button",
      "transition": "LeadCaptureModal"
    },
    "LeadCaptureModal": {
      "type": "UI Gate / Modal",
      "inputs": [
        {
          "field": "phone_number",
          "validation": "Strict format validation (e.g., E.164)"
        },
        {
          "field": "name",
          "validation": "Text string (Optional or Required)"
        }
      ],
      "actions": {
        "on_submit_success": "InitializeVapiSession",
        "on_cancel": "ReturnToEntryPoint"
      }
    },
    "InitializeVapiSession": {
      "type": "System Background State",
      "processes": [
        "Request browser microphone permissions",
        "Instantiate Vapi WebRTC connection",
        "Inject captured 'phone_number' and 'name' as metadata into the Vapi call payload"
      ],
      "transitions": {
        "on_connected": "ActiveCallInterface",
        "on_mic_denied": "MicrophoneErrorState"
      }
    },
    "ActiveCallInterface": {
      "type": "Audio Visualizer / Active State",
      "displays": [
        "Call duration timer",
        "Audio waveform or pulse animation",
        "Mute/Unmute microphone toggle",
        "End Call button"
      ],
      "actions": {
        "on_end_call_clicked": "TerminateVapiSession",
        "on_vapi_disconnect": "TerminateVapiSession"
      }
    },
    "TerminateVapiSession": {
      "type": "System Transition",
      "processes": [
        "Close WebRTC connection",
        "Trigger webhook to backend containing Vapi call transcript, recording URL, and lead metadata"
      ],
      "transition": "PostCallProcessing"
    },
    "PostCallProcessing": {
      "type": "Background Automation",
      "integrations": {
        "Twilio_User_Facing": "Dispatch WhatsApp summary to the user's captured 'phone_number'",
        "Twilio_Owner_Facing": "Dispatch lead payload (WhatsApp/SMS) to Fred/Support team"
      },
      "transition": "CallCompleteToast"
    },
    "CallCompleteToast": {
      "type": "UI Feedback",
      "display": "Success toast: 'Thanks for chatting! A summary has been sent to your WhatsApp.'",
      "transition": "ReturnToEntryPoint"
    }
  }
}
```

### Domain 2: Text-Based Chatbot Flow (LLM API)
This flow handles the persistent text widget. Lead capture is handled conversationally by the LLM before Twilio dispatch occurs.

```json
{
  "domain": "Text-Based Chatbot & Lead Routing Flow",
  "actors": [
    "Standard User",
    "Text AI Assistant",
    "Twilio Messaging Service"
  ],
  "routing_tree": {
    "EntryPoint": {
      "screen": "Global Persistent UI",
      "action": "User clicks the floating Chat Toggle button",
      "transition": "ChatWindowActive"
    },
    "ChatWindowActive": {
      "type": "Interactive UI Component",
      "displays": [
        "Chat header with 'Online' status",
        "Message history container",
        "Input field and send button"
      ],
      "actions": {
        "on_open": "Trigger Welcome Message ('Hi, I'm Fred's assistant...')",
        "on_message_sent": "ProcessInboundMessage"
      }
    },
    "ProcessInboundMessage": {
      "type": "System Background State",
      "processes": [
        "Display 'Typing...' indicator",
        "Send message payload to LLM API (e.g., Claude/OpenAI)",
        "LLM evaluates intent (General QA vs. Quote/Booking)"
      ],
      "transitions": {
        "on_general_query": "DisplayAIResponse",
        "on_intent_booking": "ConversationalLeadCapture"
      }
    },
    "ConversationalLeadCapture": {
      "type": "AI Driven State",
      "action": "AI explicitly asks for 'name' and 'phone_number' in the chat thread before proceeding",
      "validation": "LLM extracts and validates E.164 format internally",
      "transition": "DisplayAIResponse"
    },
    "DisplayAIResponse": {
      "type": "UI Feedback",
      "action": "Append AI message to chat history",
      "transition": "AwaitNextUserAction"
    },
    "SessionTermination": {
      "type": "System Transition",
      "triggers": [
        "User closes browser tab",
        "Inactivity timeout (e.g., 10 minutes)",
        "User explicitly says 'Goodbye'"
      ],
      "transition": "PostChatProcessing"
    },
    "PostChatProcessing": {
      "type": "Background Automation",
      "condition": "Execute ONLY IF 'phone_number' was successfully extracted during chat",
      "integrations": {
        "Twilio_User_Facing": "Dispatch WhatsApp chat summary and next steps to the captured 'phone_number'",
        "Twilio_Owner_Facing": "Dispatch full chat transcript and lead details to Fred/Support team via SMS/WhatsApp"
      },
      "transition": "End"
    }
  }
}
```

### Domain 3: Asynchronous Contact Form Flow (Next.js API)
This flow handles the static contact section. It relies on standard frontend validation and serverless API routes to trigger Twilio immediately.

```json
{
  "domain": "Asynchronous Contact Form & Notification Flow",
  "actors": [
    "Standard User",
    "Next.js API Route",
    "Twilio Messaging Service"
  ],
  "routing_tree": {
    "EntryPoint": {
      "screen": "Contact Section (#contact)",
      "action": "User interacts with form fields",
      "transition": "FormInputState"
    },
    "FormInputState": {
      "type": "UI Component",
      "inputs": [
        { "field": "firstName", "required": true },
        { "field": "lastName", "required": true },
        { "field": "phone", "required": false },
        { "field": "email", "required": true },
        { "field": "serviceNeeded", "required": false },
        { "field": "message", "required": false }
      ],
      "actions": {
        "on_submit_clicked": "ClientSideValidation"
      }
    },
    "ClientSideValidation": {
      "type": "Logic Gate",
      "processes": [
        "Check required fields",
        "Validate email regex",
        "Validate phone format if provided"
      ],
      "transitions": {
        "on_fail": "DisplayInlineErrors",
        "on_pass": "SubmitToAPIRoute"
      }
    },
    "SubmitToAPIRoute": {
      "type": "Serverless Backend Process",
      "processes": [
        "Disable submit button / Show loading state",
        "POST payload to '/api/contact'",
        "Server-side re-validation of payload"
      ],
      "transitions": {
        "on_server_error": "DisplayToastError",
        "on_success": "PostSubmissionProcessing"
      }
    },
    "PostSubmissionProcessing": {
      "type": "Background Automation",
      "integrations": {
        "Twilio_User_Facing": "Dispatch WhatsApp confirmation ('Fred's Plumbing received your request regarding [serviceNeeded]') IF 'phone' is provided",
        "Twilio_Owner_Facing": "Dispatch structured lead payload to Fred's device (Name, Contact, Service, Message)"
      },
      "transition": "FormSuccessState"
    },
    "FormSuccessState": {
      "type": "UI Feedback",
      "displays": [
        "Hide submit button",
        "Reveal inline success message ('Message sent! We'll be in touch within 2 hours.')"
      ],
      "actions": {
        "on_timeout_5s": "ResetFormToDefault"
      }
    }
  }
}
```

---

## 3. Implementation Rules for the Agent
1. **Analyze & Clarify First:** Do not begin drafting frontend components or writing database schemas until explicitly instructed.
2. **Step-by-Step Breakdown:** Work through these domains sequentially (e.g., Domain 1 first, then Domain 2).
3. **Robustness:** Ensure all integrations with Twilio and Vapi are wrapped in comprehensive `try-except` blocks.
4. **Documentation:** Heavily comment all complex logic and track progress in `Progress.md`.
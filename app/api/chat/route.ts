import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import twilio from "twilio";
import { sharedSystemPrompt } from "@/src/lib/aiConfig";

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

const MODEL = "gemini-flash-lite-latest";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type GeminiRole = "user" | "model";
interface GeminiContent {
  role: GeminiRole;
  parts: { text?: string; functionCall?: object; functionResponse?: object }[];
}

interface LeadExtraction {
  name: string | null;
  phone: string | null;
  issue: string | null;
}

// ─── Tool Definitions ──────────────────────────────────────────────────────────
// Mirrors the tools registered in vapiAssistantConfig so both voice + chat
// share identical capability.
const chatbotTools = [
  {
    functionDeclarations: [
      {
        name: "check_availability",
        description:
          "Check if a master plumber is available on a specific date or timeframe requested by the customer. Call this whenever the user wants to schedule a visit or asks about availability.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            requestedDate: {
              type: Type.STRING,
              description:
                "The date or timeframe the customer wants (e.g. 'tomorrow morning', 'next Friday afternoon').",
            },
          },
          required: ["requestedDate"],
        },
      },
    ],
  },
];

// ─── Tool Executor ─────────────────────────────────────────────────────────────
function executeCheckAvailability(requestedDate: string): string {
  // MOCK: In production, query Google Calendar / DB here.
  return `We have an opening on ${requestedDate} between 2 PM and 4 PM. Would you like me to pencil that in for you?`;
}

// ─── Lead Extraction ───────────────────────────────────────────────────────────
async function extractLeadWithLLM(messages: ChatMessage[]): Promise<LeadExtraction> {
  const conversationText = messages
    .map((m) => `${m.role === "user" ? "Customer" : "Assistant"}: ${m.content}`)
    .join("\n");

  const extractionPrompt = `You are a data extraction assistant. Read the following customer service conversation and extract the key lead data.

Return ONLY a valid JSON object with these exact fields:
{
  "name": "customer's first name, or null if not provided",
  "phone": "customer's phone number including country code if given, or null if not provided",
  "issue": "one-sentence summary of the plumbing issue described, or null if unclear"
}

Do not add any explanation. Only return the JSON object.

Conversation:
${conversationText}`;

  try {
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: extractionPrompt }] }],
      config: { temperature: 0, maxOutputTokens: 150 },
    });

    const raw = result.text?.trim() ?? "{}";
    const cleaned = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "").trim();
    return JSON.parse(cleaned) as LeadExtraction;
  } catch {
    return { name: null, phone: null, issue: null };
  }
}

// ─── Main Handler ──────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    const { messages, twilioFired } = await req.json() as {
      messages: ChatMessage[];
      twilioFired: boolean;
    };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages array" }, { status: 400 });
    }

    // Build chatbot system instruction
    const chatbotPreamble = `
IMPORTANT — THIS IS A TEXT CHAT CONTEXT:
You are Fred's Plumbing virtual assistant responding in a website chat widget.
You do NOT yet know the user's name or phone number. Do not pretend otherwise.
Your opening reply should be brief and friendly — ask what plumbing issue they need help with.
As the conversation progresses and the user describes their issue, naturally ask for:
1. Their first name (so you can address them personally).
2. A callback phone number (so Fred can follow up).
Collect these one at a time, not all at once. Only ask once — if they decline, move on.
When a user asks about scheduling or availability, ALWAYS call the check_availability tool — never guess.
Once you have both name and phone, confirm you have passed their details to Fred's team.
`;
    const sharedKnowledgeBase = sharedSystemPrompt
      .replace(/\{\{userName\}\}/g, "the customer")
      .replace(/\{\{userPhone\}\}/g, "their phone number (not yet provided)");

    const systemInstruction = chatbotPreamble + sharedKnowledgeBase;

    // Convert history to Gemini format
    const geminiContents: GeminiContent[] = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    // ── First Gemini call (may return a functionCall instead of text) ──────────
    const firstResponse = await ai.models.generateContent({
      model: MODEL,
      contents: geminiContents,
      config: {
        systemInstruction,
        temperature: 0.6,
        maxOutputTokens: 300,
        tools: chatbotTools,
      },
    });

    let reply: string;
    const firstPart = firstResponse.candidates?.[0]?.content?.parts?.[0];

    if (firstPart && "functionCall" in firstPart && firstPart.functionCall) {
      // ── Gemini wants to call a tool ──────────────────────────────────────────
      const fnCall = firstPart.functionCall as { name: string; args: Record<string, string> };
      console.log(`[Chatbot Tool Call]: ${fnCall.name}`, fnCall.args);

      let toolResult = "Tool executed.";
      if (fnCall.name === "check_availability") {
        toolResult = executeCheckAvailability(fnCall.args.requestedDate ?? "the requested date");
      }

      // Send function result back to Gemini for the final spoken reply
      const followUpContents: GeminiContent[] = [
        ...geminiContents,
        {
          role: "model",
          parts: [{ functionCall: fnCall }],
        },
        {
          role: "user",
          parts: [
            {
              functionResponse: {
                name: fnCall.name,
                response: { result: toolResult },
              },
            },
          ],
        },
      ];

      const finalResponse = await ai.models.generateContent({
        model: MODEL,
        contents: followUpContents,
        config: { systemInstruction, temperature: 0.6, maxOutputTokens: 300 },
      });

      reply = finalResponse.text ?? "I'm having trouble responding right now.";
    } else {
      // ── Normal text reply ────────────────────────────────────────────────────
      reply = firstResponse.text ?? "I'm having trouble responding right now.";
    }

    // ── LLM-powered lead extraction + Twilio dispatch ─────────────────────────
    let justFiredTwilio = false;
    let extractedLead: LeadExtraction = { name: null, phone: null, issue: null };

    if (!twilioFired) {
      const fullHistory: ChatMessage[] = [
        ...messages,
        { role: "assistant", content: reply },
      ];

      extractedLead = await extractLeadWithLLM(fullHistory);

      if (extractedLead.name && extractedLead.phone) {
        justFiredTwilio = true;
        try {
          const twilioClient = twilio(
            process.env.TWILIO_ACCOUNT_SID,
            process.env.TWILIO_AUTH_TOKEN
          );
          const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER || "+14155238886";
          const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER;
          const issueText = extractedLead.issue ?? "Plumbing issue (see chat)";

          if (ownerNumber) {
            await twilioClient.messages.create({
              body: [
                `🔧 *NEW CHAT LEAD*`,
                `*Name:* ${extractedLead.name}`,
                `*Phone:* ${extractedLead.phone}`,
                `*Issue:* ${issueText}`,
                `\n_Captured via website chatbot._`,
              ].join("\n"),
              from: `whatsapp:${twilioNumber}`,
              to: `whatsapp:${ownerNumber}`,
            });
          }

          await twilioClient.messages.create({
            body: `Hi ${extractedLead.name}! ✅ This is Fred's Plumbing. We've received your details and a plumber will call you at ${extractedLead.phone} shortly. For urgent issues call us at (555) 000-1234.`,
            from: `whatsapp:${twilioNumber}`,
            to: `whatsapp:${extractedLead.phone}`,
          });

          console.log(`[Chat Lead Dispatched] Name: ${extractedLead.name}, Phone: ${extractedLead.phone}`);
        } catch (twilioError) {
          console.error("[Twilio Chat Dispatch Error]:", twilioError);
          justFiredTwilio = false;
        }
      }
    }

    return NextResponse.json({
      reply,
      twilioFired: twilioFired || justFiredTwilio,
      detectedName: extractedLead.name,
    });
  } catch (error) {
    console.error("[Chat API Error]:", error);
    return NextResponse.json(
      { error: "Failed to get AI response. Please try again." },
      { status: 500 }
    );
  }
}

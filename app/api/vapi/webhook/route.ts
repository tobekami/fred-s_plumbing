import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

/**
 * Uses Gemini to turn a raw Vapi transcript into a structured WhatsApp-ready summary.
 */
async function generateCallSummary(transcript: string, userName: string, userPhone: string): Promise<string> {
  try {
    const prompt = `You are a dispatch assistant for Fred's Plumbing. A customer just finished a voice call with our AI receptionist.

Read the transcript below and write a concise, WhatsApp-friendly dispatch summary for Fred (the business owner).
Format it EXACTLY with these sections:
- *Customer:* ${userName}
- *Phone:* ${userPhone}
- *Issue:* [1 sentence describing the plumbing problem]
- *Urgency:* [Emergency / Routine / Quote Request]
- *Address:* [if provided, else "Not provided"]
- *Requested Time:* [if mentioned, else "Flexible"]
- *Notes:* [any other relevant details]

Keep it under 200 words. Use WhatsApp bold (*word*) for the labels only.

Transcript:
${transcript}`;

    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { temperature: 0.2, maxOutputTokens: 300 },
    });

    return response.text ?? 'Summary unavailable.';
  } catch (err) {
    console.error('[Gemini Summary Error]:', err);
    // Fallback: return truncated raw transcript
    return `Raw transcript (summary failed):\n${transcript.substring(0, 400)}${transcript.length > 400 ? '...' : ''}`;
  }
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    // ----------------------------------------------------------------------
    // 1. TOOL CALLING ROUTER
    // Vapi sends message.type === 'tool-calls' (NOT 'function-call')
    // Response must be { results: [{ toolCallId, result }] }
    // ----------------------------------------------------------------------
    if (payload?.message?.type === 'tool-calls') {
      const toolCallList = payload.message.toolCallList ?? [];
      console.log(`[VAPI TOOL]: ${toolCallList.length} tool(s) requested`);

      const results = toolCallList.map((toolCall: {
        id: string;
        function: { name: string; arguments: string };
      }) => {
        const fnName = toolCall.function.name;
        let args: Record<string, string> = {};

        try {
          args = JSON.parse(toolCall.function.arguments);
        } catch {
          args = {};
        }

        console.log(`[VAPI TOOL]: Executing -> ${fnName}`, args);

        if (fnName === 'check_availability') {
          const requestedDate = args.requestedDate ?? 'the requested date';
          // MOCK: In production, query Google Calendar / DB here
          const result = `We have an opening on ${requestedDate} between 2 PM and 4 PM. Shall I book that for you?`;
          return { toolCallId: toolCall.id, result };
        }

        // Fallback for any unknown tool
        return { toolCallId: toolCall.id, result: 'Done.' };
      });

      // Vapi requires this exact shape to resume the conversation
      return NextResponse.json({ results });
    }

    // ----------------------------------------------------------------------
    // 2. END OF CALL REPORT
    // Triggered when the call hangs up. Contains transcript + call metadata.
    // We run the transcript through Gemini first, then fire Twilio.
    // ----------------------------------------------------------------------
    if (payload?.message?.type === 'end-of-call-report') {
      const callData = payload.message.call;
      const transcript = payload.message.transcript || 'No transcript recorded.';

      // Recover the lead details we injected via variableValues in vapi.start()
      const variables =
        callData?.assistantOverrides?.variableValues ||
        payload.message.variables ||
        {};
      const userName = variables.userName || 'Customer';
      const userPhone = variables.userPhone;

      if (!userPhone) {
        console.warn('[VAPI WEBHOOK]: No userPhone found. Skipping Twilio dispatch.');
        return NextResponse.json({ status: 'skipped', reason: 'Missing userPhone' });
      }

      // Generate a proper Gemini summary instead of raw transcript dump
      console.log('[VAPI WEBHOOK]: Generating Gemini call summary...');
      const summary = await generateCallSummary(transcript, userName, userPhone);

      const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER || '+14155238886';
      const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER;

      // Alert Fred with the AI-generated structured summary
      if (ownerNumber) {
        await twilioClient.messages.create({
          body: `🚨 *NEW VOICE LEAD* 🚨\n\n${summary}`,
          from: `whatsapp:${twilioNumber}`,
          to: `whatsapp:${ownerNumber}`,
        });
      }

      // Confirmation to the customer
      await twilioClient.messages.create({
        body: `Hi ${userName}! 👋 This is Fred's Plumbing. Thanks for your call — we've got your details and a plumber will be in touch shortly. For urgent issues call (555) 000-1234.`,
        from: `whatsapp:${twilioNumber}`,
        to: `whatsapp:${userPhone}`,
      });

      console.log(`[VAPI WEBHOOK]: Dual dispatch complete for ${userName} (${userPhone})`);
      return NextResponse.json({ status: 'success' });
    }

    // Acknowledge all other Vapi webhook types gracefully
    return NextResponse.json({ status: 'ignored', type: payload?.message?.type });

  } catch (error) {
    console.error('[VAPI WEBHOOK ERROR]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

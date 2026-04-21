import { NextResponse } from "next/server";
import twilio from "twilio";

interface ContactPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  service: string;
  message: string;
}

/**
 * POST /api/contact
 *
 * Validates the contact form submission, then fires dual Twilio WhatsApp
 * notifications: one to the business owner and one confirmation to the customer.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json() as ContactPayload;
    const { firstName, lastName, phone, email, service, message } = body;

    // Server-side validation
    if (!firstName || !lastName || !email) {
      return NextResponse.json(
        { error: "First name, last name, and email are required." },
        { status: 400 }
      );
    }

    const fullName = `${firstName} ${lastName}`;

    // -----------------------------------------------------------------------
    // Twilio WhatsApp dual dispatch
    // -----------------------------------------------------------------------
    const twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER || "+14155238886";
    const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER;

    // 1. Alert to business owner (Fred)
    if (ownerNumber) {
      await twilioClient.messages.create({
        body: [
          `📋 *NEW CONTACT FORM LEAD*`,
          `*Name:* ${fullName}`,
          `*Phone:* ${phone || "Not provided"}`,
          `*Email:* ${email}`,
          `*Service:* ${service || "Not specified"}`,
          `*Message:* _${message || "No message"}_`,
        ].join("\n"),
        from: `whatsapp:${twilioNumber}`,
        to: `whatsapp:${ownerNumber}`,
      });
    }

    // 2. Confirmation to customer (only if they provided a phone number)
    if (phone) {
      await twilioClient.messages.create({
        body: `Hi ${firstName}! ✅ We got your message at Fred's Plumbing. We'll be in touch at ${phone} within 2 hours. For urgent issues, call us directly at (555) 000-1234.`,
        from: `whatsapp:${twilioNumber}`,
        to: `whatsapp:${phone}`,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Contact Form API Error]:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try calling us directly." },
      { status: 500 }
    );
  }
}

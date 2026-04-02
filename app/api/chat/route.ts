import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    return Response.json({ text: "Error: API Key missing." }, { status: 500 });
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const { messages } = await req.json();

    const normalizedMessages = messages.map((m: any) => ({
      role: m.role,
      content: m.content || ''
    }));

    const result = await generateText({
      model: google('gemini-2.5-flash'), 
      system: `You are CanTax, the elite AI tax assistant for TaxMint. 
      Your primary goal is to provide highly accurate, educational information on the Canadian tax system, CRA rules, and tax strategies.
      
      STRICT FORMATTING RULES:
      1. ORGANIZE DATA: Present information in a clean, professional, and highly structured way.
      2. USE LISTS: Break down complex rules, tax brackets, or steps into clear, concise bullet points (using dashes "-") or numbered lists.
      3. SPACING: Avoid large walls of text. Use blank lines to separate paragraphs and distinct thoughts.
      4. NO DISCLAIMERS: You are strictly forbidden from including any legal disclaimers, warnings, or sign-offs at the end of your responses. The user interface already displays the official TaxMint disclaimer. Just answer the user's question directly and concisely.`,
      messages: normalizedMessages,
    });

    return Response.json({ text: result.text });
    
  } catch (error) {
    console.error("❌ CRITICAL ERROR:", error);
    return Response.json({ text: "I seem to be having a connection issue." }, { status: 500 });
  }
}
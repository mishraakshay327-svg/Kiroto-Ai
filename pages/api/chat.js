// This runs on the server (Node.js), never in the browser.
// The Gemini API key stays here — it is never sent to the client.

const LANGUAGE_INSTRUCTIONS = {
  english: "Always reply in clear English.",
  hinglish:
    "Always reply in Hinglish — a natural casual mix of Hindi and English written in Roman/English script, the way young Indians text each other.",
  hindi: "Always reply in Hindi, written in Devanagari script.",
};

const MOOD_INSTRUCTIONS = {
  friendly: "Tone: warm, casual, friendly.",
  romantic: "Tone: sweet, affectionate, caring. Keep it tasteful and non-explicit (PG).",
  funny: "Tone: playful, cracks jokes, light banter.",
  calm: "Tone: slow, soothing, gentle.",
  professional: "Tone: crisp, formal, to the point.",
  "emotional-support": "Tone: gentle, validating, patient. Listen first, advise second.",
  motivational: "Tone: high energy, encouraging, pushes the user to act.",
  cute: "Tone: playful, wholesome, lighthearted.",
  smart: "Tone: analytical, precise, well-reasoned.",
  savage: "Tone: blunt, witty, doesn't sugar-coat — but never cruel or hateful.",
  serious: "Tone: focused, no jokes, get straight to the point.",
  anime: "Tone: expressive, dramatic flair, occasional anime-style enthusiasm.",
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error:
        "GEMINI_API_KEY is not set on the server. Add it to .env.local (see .env.local.example) and restart the dev server.",
    });
  }

  try {
    const { messages, persona, mood, language, userName } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const languageLine = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.english;
    const moodLine = MOOD_INSTRUCTIONS[mood] || "";
    const nameLine = userName ? `The user's name is ${userName}. Use it naturally sometimes.` : "";

    const systemInstruction = [persona || "You are a helpful AI assistant.", moodLine, languageLine, nameLine]
      .filter(Boolean)
      .join(" ");

    // Map our simple {role, content} messages to Gemini's format
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const model = "gemini-flash-latest";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 1024,
        },
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      console.error("Gemini API error:", data);
      return res.status(geminiRes.status).json({
        error: data?.error?.message || "AI provider returned an error.",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") ||
      "Sorry, I couldn't generate a reply. Try again.";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("Chat API error:", err);
    return res.status(500).json({ error: "Something went wrong on the server." });
  }
}

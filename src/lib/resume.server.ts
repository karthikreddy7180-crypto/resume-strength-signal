import { generateResponse, GatewayError, PaymentRequiredError, RateLimitError } from "@lovable.dev/ai-gateway";
import { extractText, getDocumentProxy } from "unpdf";

export type Analysis = {
  score: number;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
};

export async function pdfToText(base64: string): Promise<string> {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text.trim();
}

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["score", "summary", "matchedSkills", "missingSkills", "suggestions"],
  properties: {
    score: { type: "integer", description: "ATS match score 0-100" },
    summary: { type: "string" },
    matchedSkills: { type: "array", items: { type: "string" } },
    missingSkills: { type: "array", items: { type: "string" } },
    suggestions: { type: "array", items: { type: "string" }, description: "Exactly 5 suggestions" },
  },
};

export async function analyze(resume: string, jd: string): Promise<{ result?: Analysis; error?: string }> {
  try {
    const res = await generateResponse({
      model: "openai/gpt-6-astra",
      instructions:
        "You are an ATS (Applicant Tracking System) expert. Compare the resume to the job description. Give an honest match score out of 100 based on skills, keywords, experience and education fit. List skills/keywords from the job that the resume has, those it is missing, a 1-2 sentence summary, and exactly 5 concrete, specific suggestions to improve the resume for this job.",
      input: [
        { role: "user", content: `JOB DESCRIPTION:\n${jd.slice(0, 15000)}\n\nRESUME:\n${resume.slice(0, 20000)}` },
      ],
      text: { format: { type: "json_schema", name: "ats_analysis", schema, strict: true } },
    });
    let out = "";
    for (const item of res.output ?? []) {
      if (item.type === "message") {
        for (const c of item.content) if (c.type === "output_text") out += c.text;
      }
    }
    const parsed = JSON.parse(out) as Analysis;
    parsed.score = Math.max(0, Math.min(100, Math.round(parsed.score)));
    parsed.suggestions = parsed.suggestions.slice(0, 5);
    return { result: parsed };
  } catch (e) {
    console.error("analyze failed", e);
    if (e instanceof RateLimitError) return { error: "Too many requests right now. Please wait a moment and try again." };
    if (e instanceof PaymentRequiredError) return { error: "AI credits have run out for this app." };
    if (e instanceof GatewayError) return { error: "The AI service couldn't complete the analysis. Please try again." };
    return { error: "Something went wrong while analyzing. Please try again." };
  }
}

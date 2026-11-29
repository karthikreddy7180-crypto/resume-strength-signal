import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { analyze, pdfToText } from "./resume.server";

export const analyzeResume = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        pdfBase64: z.string().min(1).max(8_000_000),
        jobDescription: z.string().trim().min(30, "Please paste a fuller job description").max(20000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    let text = "";
    try {
      text = await pdfToText(data.pdfBase64);
    } catch (e) {
      console.error("pdf parse failed", e);
      return { error: "Couldn't read that PDF. Please upload a text-based PDF resume." };
    }
    if (text.length < 50) return { error: "No readable text found in the PDF (is it a scanned image?)." };
    return analyze(text, data.jobDescription);
  });

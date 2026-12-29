import { GoogleGenAI } from "@google/genai";
import { extractText, getDocumentProxy } from "unpdf";

const ai = new GoogleGenAI({});
const list = { type: "array", items: { type: "string" } };
const schema = {
    type: "object",
    properties: { matched: list, missing: list, suggestions: list },
    required: ["matched", "missing", "suggestions"],
};
function withTimeout(promise, ms) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("TIMEOUT")), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
const fail = (error, status) => Response.json({ error }, { status });

export async function POST(req) {
    try {
        const form = await req.formData();
        const file = form.get("file");
        const job = form.get("job");

        if (!file || file.type !== "application/pdf" || file.size > 2 * 1024 * 1024) {
            return fail("Upload a PDF under 2 MB", 400);
        }
        if (!job?.trim()) return fail("Job description is required", 400);

        const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
        const { text } = await extractText(pdf, { mergePages: true });
        if (!text.trim()) return fail("No text found. Is it a scanned PDF?", 400);

        // hide emails and Indian mobile numbers before sending to the AI
        const resume = text
            .replace(/\S+@\S+/g, "[email]")
            .replace(/(\+91[\s-]?)?\b\d{5}[\s-]?\d{5}\b/g, "[phone]");

        const interaction = await withTimeout(ai.interactions.create({
            model: "gemini-3.5-flash-lite",
            input: `If the job description is only a role title, first work out 8 to 12 specific skills usually expected for that role. Otherwise, use the skills named in the description. Put each skill in "matched" if the resume shows it, otherwise in "missing". List specific skills and tools, never the role title or a broad field.Also give 3 to 4 short suggestions to improve the resume for this job. Base them only on what the resume shows. Never invent experience or skills. For a missing skill, suggest adding it only after the person has learned and used it.

RESUME:
${resume}

JOB DESCRIPTION:
${job}`,
            response_format: { type: "text", mime_type: "application/json", schema },
        }), 30000)

        const { matched, missing, suggestions } = JSON.parse(interaction.output_text);
        const total = matched.length + missing.length;
        const score = total ? Math.round((matched.length / total) * 100) : 0;

        return Response.json({ score, matched, missing, suggestions });
    } catch (err) {
        console.error(err);
        if (err.message === "TIMEOUT" || err.statusCode === 503 || err.statusCode === 429) {
            return fail("AI is busy right now. Please try again in a minute.", 503);
        }
        return fail("Could not analyse. Please try again.", 500);
    }
}
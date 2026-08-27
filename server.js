import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import path from "path";
import {
    fileURLToPath
} from "url";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const model = process.env.MODEL || "gpt-5.6-luna";

if (!process.env.OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY is not set. Add it to .env before using Nova AI.");
}

const client = new OpenAI( {
    apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({
    limit: "10mb"
}));
app.use(express.static("public"));

const SYSTEM_PROMPT = `
You are Nova AI, a helpful, friendly general-purpose AI assistant.
Be accurate, clear, and age-appropriate. Help with school subjects, coding,
math, writing, project presentations, research, and everyday questions.
Explain difficult ideas simply when the user asks. Never claim to have done
something you did not do. When current information is required, use web search
when available.
`;

app.post("/api/chat", async (req, res) => {
    try {
        const {
            messages = [], useWeb = false
        } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: "No messages supplied."
            });
        }

        const input = messages.slice(-30).map(m => ({
            role: m.role === "assistant" ? "assistant": "user",
            content: typeof m.content === "string" ? m.content: String(m.content)
        }));

        const response = await client.responses.create({
            model,
            instructions: SYSTEM_PROMPT,
            input,
            tools: useWeb ? [{
                type: "web_search_preview"
            }]: undefined
        });

        res.json({
            text: response.output_text || "I couldn't generate a response.",
            responseId: response.id
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: error?.message || "Nova AI encountered an error."
        });
    }
});

app.get("*splat", (req, res) => {
    res.sendFile(path.resolve("public/index.html"));
});

app.listen(port, () => {
    console.log(`Nova AI running at http://localhost:${port}`);
});

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.json({
        status: "JARVIS Backend Online",
        ai: "Ready"
    });
});

app.post("/chat", async (req, res) => {
    try {
        const message = req.body?.message;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                reply: "Please provide a message."
            });
        }

        const apiKey = process.env.OPENAI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                reply: "OPENAI_API_KEY is missing in Render."
            });
        }

        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "gpt-6.3-astra",
                    instructions:
                        "You are JARVIS, a personal AI assistant. " +
                        "Understand Tamil, English and Tanglish. " +
                        "Reply naturally in the user's language. " +
                        "Give clear and useful answers.",
                    input: message
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            const errorCode =
                data.error?.code || "unknown_error";

            const errorMessage =
                data.error?.message || "Unknown OpenAI error";

            console.error("OPENAI ERROR:", {
                status: response.status,
                code: errorCode,
                message: errorMessage
            });

            return res.status(502).json({
                reply:
                    "OpenAI Error [" + errorCode + "]: " +
                    errorMessage
            });
        }

        const reply = (
            data.output_text ||
            (data.output || [])
                .filter(item => item.type === "message")
                .flatMap(item => item.content || [])
                .filter(item => item.type === "output_text")
                .map(item => item.text)
                .join("\n")
        ).trim();

        if (!reply) {
            console.error("Empty AI response:", data);

            return res.status(502).json({
                reply: "OpenAI returned an empty response."
            });
        }

        return res.json({
            reply: reply
        });

    } catch (error) {
        console.error("BACKEND ERROR:", error);

        return res.status(500).json({
            reply:
                "Backend error: " + error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("JARVIS server running on port " + PORT);
});

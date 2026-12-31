import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.json({ status: "JARVIS Backend Online" });
});

app.post("/chat", async (req, res) => {
    try {
        const message = req.body.message;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                reply: "Please say something."
            });
        }

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({
                reply: "API key is missing."
            });
        }

        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-6.3-astra",
                    instructions: "You are JARVIS, a personal AI assistant. Reply naturally and briefly. Understand Tamil and English.",
                    input: message
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("OpenAI error:", data);
            return res.status(500).json({
                reply: "AI service error. Please check the API configuration."
            });
        }

        const reply = (data.output || [])
            .filter(item => item.type === "message")
            .flatMap(item => item.content || [])
            .filter(item => item.type === "output_text")
            .map(item => item.text)
            .join("\n");

        res.json({
            reply: reply || "I couldn't generate a response."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            reply: "Server error. Please try again."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`JARVIS server running on port ${PORT}`);
});

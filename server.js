
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
    res.json({
        status: "JARVIS Gemini Backend Online"
    });
});

app.post("/chat", async (req, res) => {
    try {
        const message = req.body.message;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                reply: "Please say something."
            });
        }

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({
                reply: "Gemini API key is missing."
            });
        }

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: "You are JARVIS, a personal AI assistant. Understand Tamil, English and Tanglish. Reply naturally and clearly. Keep answers concise unless more detail is requested."
                        }]
                    },
                    contents: [{
                        role: "user",
                        parts: [{
                            text: message
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1024
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API Error:", data);

            return res.status(response.status).json({
                reply: "Gemini API Error: " +
                    (data.error?.message || "Unknown error")
            });
        }

        const reply = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("\n");

        res.json({
            reply: reply || "I couldn't generate a response."
        });

    } catch (error) {
        console.error("Server Error:", error);

        res.status(500).json({
            reply: "Server Error: " + error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("JARVIS Gemini server running on port " + PORT);
});



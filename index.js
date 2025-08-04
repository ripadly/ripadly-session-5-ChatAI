import'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
//import {GoogleGenAI} from "google/genai";
import { GoogleGenAI } from "@google/genai";

const extractGenerateText = (data) => {
  try {
    const text =
      data?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      data?.response?.candidates?.[0]?.content?.text;

    return text ?? JSON.stringify(data, null, 2);
  } catch (err) {
    console.error("Error at Takeing Text:", err);
    return JSON.stringify(data, null, 2);
  }
}

// declare variables untuk express 
const app = express();
// declare variables untuk multer
const upload = multer();
// declare variables untuk GoogleGenAI model
const DEFAULT_MODEL = 'gemini-2.5-flash';
const DEFAULT_PORT = 3000;

//util variable untuk membaut satu object mapper
const modelMapper = {
    'flash': 'gemini-2.5-flash',
    'flsh-lite': 'gemini-2.5-flash-lite',
    'pro': 'gemini-2.5-pro',
}


//helper funcition yang menentukan model mana yang digunakan 
const determineModel = (key) => {
    return modelMapper[key] ?? DEFAULT_MODEL;
}

// instantiate --> call calss the instantce 
const ai = new GoogleGenAI({
    apikey: process.env.GOOGLE_AI_STUDIO_API_KEY,
});

// Add routing from model handler
// app.post('/', (req, res) => {})




app.post('/generate-text', async (req, res) => {
    try {
        const prompt = req.body.prompt || req.query.prompt;
        if (!prompt) {
            res.status(400).json({ message: 'Prompt is required' });
            return;
        }
        const aiResponse = await ai.models.generateContent({
            model: DEFAULT_MODEL,
            contents: prompt
        });
        res.json({ result: extractGenerateText(aiResponse) });
    } catch (err) {
        res.status(500).json({ message: 'An error occurred while generating text', error: err.message });
    }
});

app.post('/chat', async (req, res) => {
    try { 
        if (!req.body) {
            return res.status(400).json({ message: "Invalid request body" });
        }
        const { messages } = req.body;
        if (!messages) {
            return res.status(400).json({ message: "Pesan masi kosong" });
        }
        const payload = messages.map(msg => ({
            role: msg.role,
            parts: [
                { text: msg.content }
            ]
        }));
        const aiResponse = await ai.models.generateContent({
            model: DEFAULT_MODEL,
            contents: payload,
            config: {
                systemInstruction:"Anda adalah asisten AI yang membantu pengguna dengan pertanyaan dan permintaan mereka. Berikan jawaban yang jelas dan informatif."
            }
        });
        res.json({ result: extractGenerateText(aiResponse) });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
});

app.post
    ('generate-text-from-imane',  
    upload.single(), 
    async (req, res) => {
        try {
            const prompt = req.body?.prompt;
        //guard clause
        if (!prompt) {
            res.status(400).json({ message: 'Prompt is required' });
            return;
        }
        const file = req.file;
        if (!file) {
            res.status(400).json({ message: 'Image file is required' });
            return;
        }

        const imgBase64 = file.buffer.toString('base64');

        const aiResponse = await ai.models.generateContent({
            model: DEFAULT_GEMINI_MODEL,
            contents: [
                { text: prompt },      
                { inlineData: { mimeType, data: imgBase64 } }  
            ]  
        });
    } catch (err) {
        res.status(500).json({ message: err.message});
    }

    }
);




// Call midelware from resive header
app.use(express.json());

app.listen(DEFAULT_PORT, () => {
   console.log("The New Server is Running"); 
   console.log("Open http://localhost:3000");
});
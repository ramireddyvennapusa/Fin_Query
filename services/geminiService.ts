
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import type { DocumentFile } from '../types';

const MODEL_NAME = 'gemini-2.5-flash';

let ai: GoogleGenAI | null = null;

function getAi() {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable not set");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
}

export async function queryFinancialDocument(document: DocumentFile, question: string): Promise<string> {
    const genAI = getAi();

    const systemInstruction = `You are an expert financial analyst. A user has uploaded a financial document. 
    Your task is to answer their questions based *only* on the content of this document. 
    Be precise and refer to specific data points when possible. 
    If the answer cannot be found in the document, clearly state that.
    Format your answers clearly. If you extract tabular data, present it in a clean, readable format using markdown tables.`;

    const documentPart = {
      inlineData: {
        mimeType: document.mimeType,
        data: document.base64,
      },
    };

    const textPart = {
      text: `Analyze the attached financial document and answer the following question: "${question}"`,
    };

    try {
        const response: GenerateContentResponse = await genAI.models.generateContent({
            model: MODEL_NAME,
            contents: { parts: [documentPart, textPart] },
            config: {
                systemInstruction: systemInstruction,
            }
        });

        if (response.text) {
             return response.text;
        } else {
            return "I was unable to find an answer in the document. The response was empty.";
        }
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("Failed to get a response from the AI model.");
    }
}

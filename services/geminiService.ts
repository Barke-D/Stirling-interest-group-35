
import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = 'gemini-3-pro-preview';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getExplanation(prompt: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: `You are an expert thermodynamics engineer. Explain the Beta Stirling Engine in this simulation. 
          Focus on technical precision regarding heat expansion, regenerative cycles, and the specific mechanical linkages shown.
          Format your response in professional Markdown.`,
          temperature: 0.7,
        },
      });
      return response.text || "I'm sorry, I couldn't generate an explanation.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "An error occurred while communicating with the AI.";
    }
  }

  async streamExplanation(prompt: string, onChunk: (chunk: string) => void): Promise<void> {
    try {
      const streamResponse = await this.ai.models.generateContentStream({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: `Explain engine dynamics briefly.`,
        },
      });

      for await (const chunk of streamResponse) {
        if (chunk.text) {
          onChunk(chunk.text);
        }
      }
    } catch (error) {
      console.error("Gemini Streaming Error:", error);
      onChunk("\n\n*Error: Failed to stream AI response.*");
    }
  }
}

export const gemini = new GeminiService();

import { GoogleGenAI } from "@google/genai";
import { DataPoint } from "../types";

// Initialize Gemini client
// API_KEY is expected to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMarketTrend = async (
  symbol: string,
  history: DataPoint[]
): Promise<string> => {
  try {
    // Extract just the prices to save tokens and be concise
    const prices = history.slice(-20).map(h => h.price.toFixed(5)).join(', ');
    const currentPrice = history[history.length - 1].price.toFixed(5);
    
    const prompt = `
      You are an expert financial trading assistant.
      Asset: ${symbol}
      Current Price: ${currentPrice}
      Recent Price History (last 20 ticks): [${prices}]

      Task: Analyze the immediate short-term trend based on these numbers.
      Is the momentum Bullish (Up) or Bearish (Down)?
      Provide a concise, 2-sentence technical analysis advice for a binary options trader who trades on 1-minute intervals.
      Do not give financial advice, just technical observation.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking for faster response
        temperature: 0.7,
      }
    });

    return response.text || "Market analysis unavailable at the moment.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Unable to connect to AI Analyst. Please try again later.";
  }
};

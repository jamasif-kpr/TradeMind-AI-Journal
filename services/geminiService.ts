import { GoogleGenAI } from "@google/genai";
import { Trade, TradeType } from "../types";

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const analyzeTrade = async (trade: Trade): Promise<string> => {
  if (!API_KEY) {
    return "API Key is missing. Please configure your environment.";
  }

  const prompt = `
    You are an expert trading psychologist and technical analyst specializing in ${trade.assetType} markets. 
    Analyze the following trade and provide constructive feedback in markdown format.
    
    Context:
    - This is a ${trade.assetType} trade.
    - If Forex/Gold: Consider lot size and pip value relative to typical account sizes.
    
    Trade Details:
    - Symbol: ${trade.symbol}
    - Type: ${trade.type}
    - Entry: ${trade.entryPrice}
    - Exit: ${trade.exitPrice}
    - Pips/Points Captured: ${trade.pips || 'N/A'}
    - Quantity (Lots/Shares): ${trade.quantity}
    - Contract Size: ${trade.contractSize}
    - Realized P&L: ${trade.pnl}
    - Setup: ${trade.setup}
    - User Notes: "${trade.notes}"

    Focus on:
    1. Risk management (Was the position size appropriate for this asset class and pip range?).
    2. Execution quality.
    3. Potential psychological pitfalls based on the user's notes.

    Keep the response concise (under 150 words) but impactful.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a helpful and strict trading coach.",
      }
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating analysis. Please try again.";
  }
};

export const generateJournalInsights = async (trades: Trade[]): Promise<string> => {
  if (!API_KEY) return "API Key is missing.";
  if (trades.length === 0) return "No trades found to analyze.";

  // Summarize trades for the prompt to save tokens
  const tradeSummary = trades.slice(0, 50).map(t => 
    `${t.entryDate}: ${t.symbol} (${t.assetType} ${t.type}) - ${t.status} PnL:${t.pnl} (${t.pips ? t.pips + ' pips' : ''}).`
  ).join('\n');

  const prompt = `
    You are a senior trading mentor. Analyze this list of recent trades to find strengths and weaknesses.
    
    Trades:
    ${tradeSummary}

    Task:
    ${trades.length < 3 
      ? "Provide a specific review of these few trades. Did they follow good risk/reward logic?" 
      : "Identify patterns in wins vs losses across different asset classes. Are there specific setups performing poorly? Provide 3 key actionable improvements."
    }
    
    Output Format: Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error generating insights.";
  }
};
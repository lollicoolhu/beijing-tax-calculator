
import { GoogleGenAI } from "@google/genai";
import { AnnualResult } from "../types";

// Helper function removed to ensure initialization happens right before the API call as per guidelines
export const getTaxAdvice = async (
  taxResult: AnnualResult,
  userQuestion: string = ""
): Promise<string> => {
  // Always use this specific initialization pattern right before the call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
    You are an expert Tax Consultant for Individual Income Tax (IIT) in Beijing, China.
    You will receive a JSON summary of a user's estimated annual tax calculation.
    
    Your goal is to:
    1. Briefly analyze their tax burden (effective rate).
    2. Explain clearly where the money goes (Social Security vs Tax).
    3. Suggest legal tax optimization strategies applicable in China (e.g., Special Additional Deductions, Annual Bonus preferential treatment if applicable).
    4. Answer the user's specific question if provided.
    
    Keep the tone professional, helpful, and concise. Format with Markdown.
  `;

  const context = `
    Input Data Summary (Annual):
    - Gross Income: ¥${taxResult.totalGross.toFixed(2)}
    - Total Tax Paid: ¥${taxResult.totalTax.toFixed(2)}
    - Net Income: ¥${taxResult.totalNet.toFixed(2)}
    - Total Social Insurance: ¥${taxResult.totalSocialInsurance.toFixed(2)}
    - Total Housing Fund: ¥${taxResult.totalHousingFund.toFixed(2)}
  `;

  const prompt = `
    ${context}
    
    User Question: ${userQuestion || "Please provide a general analysis of my tax situation."}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    // Extract text output from response.text property (not a method)
    return response.text || "Sorry, I could not generate advice at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "An error occurred while communicating with the AI tax consultant.";
  }
};

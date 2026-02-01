import { GoogleGenAI } from "@google/genai";
import { CalculationResult, SimulationState, ValuationMethod } from "../types";

const API_KEY = process.env.API_KEY || '';

export const generateInvestmentAnalysis = async (
  inputs: SimulationState,
  results: CalculationResult
): Promise<string> => {
  if (!API_KEY) {
    return "API Key is missing. Please configure the environment to receive AI analysis.";
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(val);

  const prompt = `
    You are a senior Real Estate Investment Committee member specializing in ESG and Valuation within the **UK London Market**.
    Analyze the following Terminal Value (TV) simulation for a commercial asset in London.

    **Context & External Data:**
    - Market: UK London (Prime/Secondary).
    - Regulatory Framework: Consider **MEES (Minimum Energy Efficiency Standards)** and **EPC (Energy Performance Certificate)** targets.
    - Carbon Pricing Reference: align your risk assessment with the **UK Government's 'Traded carbon values used for modelling purposes 2023'**. High carbon assets face significant obsolescence risk (Brown Discount).

    **Input Data:**
    - Annual Rental Income: ${formatCurrency(inputs.rentalIncome)}
    - Operating Expenses: ${formatCurrency(inputs.operatingExpenses)}
    - Net Operating Income (NOI): ${formatCurrency(results.noi)}
    - Base Exit Cap Rate (Yield): ${inputs.baseExitCapRate}%
    - Valuation Adjustment Method Used: ${inputs.method === ValuationMethod.MethodA ? 'Method A: Direct Liquidity Discount' : 'Method B: Risk-Adjusted Exit Yield'}
    ${inputs.method === ValuationMethod.MethodA 
      ? `- Applied Discount: ${inputs.directDiscountPercent}%` 
      : `- Applied Yield Decompression: ${inputs.capRatePremium}% (New Yield: ${results.finalExitCap}%)`}

    **Results:**
    - Base Case Terminal Value: ${formatCurrency(results.baseTV)}
    - Carbon-Adjusted Terminal Value: ${formatCurrency(results.adjustedTV)}
    - Value Destruction: ${formatCurrency(results.difference)} (${results.percentChange.toFixed(2)}%)

    **Instructions:**
    1. Provide a concise "Investment Verdict" summarizing the impact of the carbon/EPC penalty on this London asset.
    2. Explain *why* the value changed, referencing the liquidity crunch for non-compliant buildings (e.g., "Stranded Asset" risk).
    3. Recommend 2 strategic actions (e.g., Retrofit to EPC B+, CAPEX vs Value Loss analysis).
    4. Keep the tone professional, financial (UK English), and concise. Use "Yield" instead of "Cap Rate" where appropriate for UK context.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });

    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate analysis at this time. Please check your API configuration.";
  }
};
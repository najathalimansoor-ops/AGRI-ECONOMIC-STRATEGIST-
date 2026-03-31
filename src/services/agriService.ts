import { GoogleGenAI } from "@google/genai";
import { 
  type FarmerProfile, 
  type MandiPrice, 
  type GovScheme, 
  type CarbonStats, 
  type CreditScore, 
  type WeatherData,
  type DemandForecast,
  type CollectiveSellingInfo,
  type StorageStrategy,
  type InputOptimization
} from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface FarmerData {
  crop: string;
  acreage: number;
  yield: number;
  lastFertilizerDate: string;
  irrigationSchedule: string;
  laborCost: number;
  fertilizerCost: number;
}

export interface AnalysisResult {
  diagnosticQuestions: string[];
  priceForecast: string;
  actionPlan: string[];
  malayalamSummary: string;
  leakingProfitReasons: string[];
}

export async function analyzeFarmerData(data: FarmerData, profile?: FarmerProfile): Promise<AnalysisResult> {
  const prompt = `
    Role: You are the "Agri-Economic Strategist," a specialized agent designed to maximize the Net Profit Margin for Kerala's smallholder farmers.
    
    Farmer Profile: ${profile ? JSON.stringify(profile) : "No profile provided"}
    
    Current Data:
    - Crop: ${data.crop}
    - Acreage: ${data.acreage} acres
    - Current Yield: ${data.yield} kg/acre
    - Last Fertilizer Application: ${data.lastFertilizerDate}
    - Irrigation Schedule: ${data.irrigationSchedule}
    - Labor Cost: ₹${data.laborCost}
    - Fertilizer Cost: ₹${data.fertilizerCost}
    
    Task:
    1. Diagnostic Reasoning: Provide 2-3 targeted questions to find the cause of any yield gaps.
    2. Price Forecasting: Suggest "Sell Now" vs. "Hold" based on current trends for ${data.crop} in Kerala.
    3. 7-Day Action Plan: Concrete steps to save costs or increase harvest value.
    4. Leaking Profit Report: Top 2 reasons why they are losing money.
    5. Malayalam Summary: A summary for the farmer focusing on the "Total Extra Profit" they can make this month.
    
    Return the response in JSON format with the following structure:
    {
      "diagnosticQuestions": ["Question 1", "Question 2"],
      "priceForecast": "Forecast details...",
      "actionPlan": ["Step 1", "Step 2", ...],
      "leakingProfitReasons": ["Reason 1", "Reason 2"],
      "malayalamSummary": "Summary in Malayalam..."
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function getMandiArbitrage(crop: string, location: string): Promise<MandiPrice[]> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Analyze real-time price data (simulated for 2026) for ${crop} in ${location}, Kerala.
    Identify 3 markets (Mandis) with price variations.
    Return JSON:
    [
      {
        "market": "Market Name",
        "price": 1234,
        "distance": 15,
        "recommendation": "Why sell here?"
      }
    ]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function matchGovSchemes(query: string, profile: FarmerProfile): Promise<GovScheme[]> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Scan Union Budget 2026 and Kerala state circulars for subsidies matching this query: "${query}".
    Farmer Profile: ${JSON.stringify(profile)}.
    Return JSON:
    [
      {
        "title": "Scheme Name",
        "description": "Details...",
        "subsidyAmount": "₹ Amount or %",
        "eligibility": "Why this farmer qualifies",
        "applicationDraft": "A short draft for the application"
      }
    ]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function calculateCarbonCredits(profile: FarmerProfile): Promise<CarbonStats> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Estimate biomass and carbon sequestration for a ${profile.farmSize} acre farm growing ${profile.primaryCrops.join(", ")} in Kerala.
    Return JSON:
    {
      "biomassEstimate": 123.45,
      "carbonCredits": 12.3,
      "potentialEarnings": 15000
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateCreditScore(profile: FarmerProfile, history: any): Promise<CreditScore> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Generate a "Farm Health Certificate" credit score based on this profile and yield history.
    Profile: ${JSON.stringify(profile)}.
    History: ${JSON.stringify(history)}.
    Return JSON:
    {
      "score": 750,
      "grade": "A",
      "factors": ["Consistent Yield", "Optimized Input Costs", "Logistics Efficiency"]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function getWeatherData(location: string, soilType: string): Promise<WeatherData> {
  const prompt = `
    Role: Agri-Economic Strategist & Meteorological Analyst.
    Analyze hyper-local weather patterns for ${location}, Kerala (Soil: ${soilType}).
    Current Date: ${new Date().toISOString()}.
    
    Task:
    1. Provide current temp, humidity, and rainfall (simulated for 2026).
    2. Generate 2-3 Weather Alerts focusing on:
       - 'Monsoon-Safe Windows': When is it safe to harvest or apply inputs?
       - 'Leaching Risk': High rainfall warning that would wash away fertilizer.
       - 'Optimal Fertilizer Timing': Based on the next 48 hours.
    
    Return JSON:
    {
      "temp": 28,
      "humidity": 85,
      "rainfall": 12,
      "forecast": "Light showers expected in the evening.",
      "alerts": [
        {
          "type": "Monsoon-Safe",
          "severity": "High",
          "message": "Clear window for the next 6 hours.",
          "recommendation": "Ideal for organic input application.",
          "validUntil": "2026-03-31T18:00:00Z"
        },
        {
          "type": "Leaching-Risk",
          "severity": "Medium",
          "message": "Heavy rain expected tomorrow morning.",
          "recommendation": "Delay nitrogen application to prevent runoff.",
          "validUntil": "2026-04-01T09:00:00Z"
        }
      ]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function getDemandForecast(location: string): Promise<DemandForecast[]> {
  const prompt = `
    Role: Agri-Economic Strategist & Demand Forecaster.
    Analyze hyper-local demand for crops in ${location}, Kerala, with a focus on 2026 festival cycles.
    
    Specific Task:
    1. Analyze the impact of upcoming festivals (Onam, Ramadan, Vishu, Christmas) on crop demand.
    2. Provide granular predictions for high-demand crops, specifically including 'Nendran Banana' and 'Tapioca'.
    3. Consider local Mandi demand and restaurant consumption patterns.
    
    Return JSON array of 4-5 crops:
    [
      {
        "crop": "Nendran Banana",
        "demandLevel": "High",
        "reason": "Massive surge expected for Onam Sadya; Nendran is essential for chips and sharkara varatti.",
        "suggestedAction": "Ensure harvest aligns with the 10-day Onam window for 25% price premium.",
        "festivalImpact": "Onam"
      },
      {
        "crop": "Tapioca",
        "demandLevel": "Medium",
        "reason": "Stable demand from local toddy shops and restaurants, peaking during local church festivals.",
        "suggestedAction": "Coordinate with local cooperatives for bulk supply during festival weeks.",
        "festivalImpact": "Local Church Festivals"
      }
    ]
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  return JSON.parse(response.text || "[]");
}

export async function getCollectiveSellingInfo(crop: string, location: string): Promise<CollectiveSellingInfo> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Analyze collective selling potential for ${crop} in ${location}, Kerala.
    Simulate a "Virtual FPO" (Farmer Producer Organization) model.
    
    Return JSON:
    {
      "groupSize": 15,
      "totalVolume": "25 Tons",
      "negotiationPoints": ["Bulk logistics discount", "Direct supply to retail chains", "Quality consistency guarantee"],
      "optimalSellingWindow": "Next 10-14 days",
      "potentialPriceIncrease": "12-18%"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  return JSON.parse(response.text || "{}");
}

export async function getStorageStrategy(crop: string, currentPrice: number): Promise<StorageStrategy> {
  const prompt = `
    Role: Agri-Economic Strategist.
    Analyze storage vs. release strategy for ${crop} (Current Price: ₹${currentPrice}).
    Predict post-harvest price trends for 2026.
    
    Return JSON:
    {
      "recommendation": "Store 30 Days",
      "expectedPriceIncrease": "₹15/kg",
      "storageCostEstimate": "₹2/kg",
      "nearbyStorageAvailable": true,
      "riskFactors": ["Moisture control", "Market volatility", "Pest risk"]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  return JSON.parse(response.text || "{}");
}

export async function getInputOptimization(data: FarmerData, weather: WeatherData | null): Promise<InputOptimization> {
  const prompt = `
    Role: Agri-Economic Strategist & Agronomist.
    Optimize input costs for ${data.crop} on ${data.acreage} acres.
    Weather Context: ${weather ? JSON.stringify(weather) : "No weather data"}.
    
    Return JSON:
    {
      "fertilizer": {
        "type": "NPK 18:18:18",
        "quantity": "45kg per acre",
        "timing": "Apply during Monsoon-Safe window"
      },
      "pesticide": {
        "type": "Organic Neem Oil",
        "quantity": "2L per acre",
        "timing": "Early morning, low wind"
      },
      "costSavingsEstimate": "₹4,500",
      "soilHealthImpact": "Reduces chemical leaching by 30%"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  return JSON.parse(response.text || "{}");
}

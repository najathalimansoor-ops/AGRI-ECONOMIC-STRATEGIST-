export interface FarmerProfile {
  name: string;
  location: string;
  farmSize: number;
  soilType: string;
  primaryCrops: string[];
  historicalYields: Record<string, number[]>;
  lastUpdated: string;
}

export interface MandiPrice {
  market: string;
  price: number;
  distance: number;
  recommendation: string;
}

export interface GovScheme {
  title: string;
  description: string;
  subsidyAmount: string;
  eligibility: string;
  applicationDraft: string;
}

export interface CarbonStats {
  biomassEstimate: number;
  carbonCredits: number;
  potentialEarnings: number;
}

export interface WeatherAlert {
  type: 'Monsoon-Safe' | 'Leaching-Risk' | 'Heat-Stress' | 'General';
  severity: 'Low' | 'Medium' | 'High';
  message: string;
  recommendation: string;
  validUntil: string;
}

export interface WeatherData {
  temp: number;
  humidity: number;
  rainfall: number;
  forecast: string;
  alerts: WeatherAlert[];
}

export interface DemandForecast {
  crop: string;
  demandLevel: 'High' | 'Medium' | 'Low';
  reason: string;
  suggestedAction: string;
  festivalImpact?: string;
}

export interface CollectiveSellingInfo {
  groupSize: number;
  totalVolume: string;
  negotiationPoints: string[];
  optimalSellingWindow: string;
  potentialPriceIncrease: string;
}

export interface StorageStrategy {
  recommendation: 'Sell Now' | 'Store 15 Days' | 'Store 30 Days';
  expectedPriceIncrease: string;
  storageCostEstimate: string;
  nearbyStorageAvailable: boolean;
  riskFactors: string[];
}

export interface InputOptimization {
  fertilizer: {
    type: string;
    quantity: string;
    timing: string;
  };
  pesticide: {
    type: string;
    quantity: string;
    timing: string;
  };
  costSavingsEstimate: string;
  soilHealthImpact: string;
}

export interface CreditScore {
  score: number;
  grade: 'A+' | 'A' | 'B' | 'C';
  factors: string[];
  certificateUrl?: string;
}

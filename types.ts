export enum ValuationMethod {
  MethodA = 'DIRECT_DISCOUNT',
  MethodB = 'CAP_RATE_ADJUSTMENT'
}

export enum CarbonRating {
  High = 'HIGH',
  Medium = 'MEDIUM',
  Low = 'LOW'
}

export interface SimulationState {
  rentalIncome: number;
  operatingExpenses: number;
  baseExitCapRate: number; // in percent, e.g., 5.0
  method: ValuationMethod;
  
  // Method A specific
  directDiscountPercent: number; // e.g., 10-20%
  
  // Method B specific
  capRatePremium: number; // e.g., 0.5-1.0%
}

export interface CalculationResult {
  noi: number;
  baseTV: number;
  adjustedTV: number;
  difference: number;
  percentChange: number;
  finalExitCap: number;
}
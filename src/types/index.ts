export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface Investment {
  id: string;
  investmentName: string;
  investmentType: string;
  investedAmount: number;
  currentValue: number;
  purchaseDate: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface PaginatedInvestments {
  data: Investment[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PortfolioSummary {
  totalInvested: number;
  currentValue: number;
  profit: number;
  profitPercentage: number;
  totalInvestments: number;
  breakdown: {
    type: string;
    investedAmount: number;
    currentValue: number;
    profit: number;
    profitPercentage: number;
    count: number;
  }[];
}

export interface InvestmentFormData {
  investmentName: string;
  investmentType: string;
  investedAmount: string;
  currentValue: string;
  purchaseDate: string;
}

export const INVESTMENT_TYPES = [
  'Mutual Fund', 'Stock', 'ETF', 'Bond', 'Real Estate',
  'Cryptocurrency', 'Fixed Deposit', 'Gold', 'Other',
] as const;

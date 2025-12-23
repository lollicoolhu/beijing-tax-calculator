// 2024-2025 Beijing Social Insurance Limits (Approximate based on July 2024 updates)
export const BEIJING_LIMITS = {
  MIN_BASE_INSURANCE: 6821, // 社保下限
  MAX_BASE_INSURANCE: 35283, // 社保上限 (3x Avg Salary)
  MIN_BASE_HOUSING: 3500, // 公积金下限 (Approx, depends on district, using safe min)
  MAX_BASE_HOUSING: 35283, // 公积金上限
  THRESHOLD: 5000, // 个税起征点
};

// Personal Rates in Beijing
export const RATES = {
  PENSION: 0.08, // 养老 8%
  MEDICAL: 0.02, // 医疗 2%
  MEDICAL_FIXED: 3, // 医疗大病互助 3元
  UNEMPLOYMENT: 0.005, // 失业 0.5% (农村户口可能不同，这里取城市标准)
};

// IIT Progressive Rates (Comprehensive Income)
export const TAX_BRACKETS = [
  { limit: 36000, rate: 0.03, quick: 0 },
  { limit: 144000, rate: 0.10, quick: 2520 },
  { limit: 300000, rate: 0.20, quick: 16920 },
  { limit: 420000, rate: 0.25, quick: 31920 },
  { limit: 660000, rate: 0.30, quick: 52920 },
  { limit: 960000, rate: 0.35, quick: 85920 },
  { limit: Infinity, rate: 0.45, quick: 181920 },
];
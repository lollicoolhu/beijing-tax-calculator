
export interface TaxInput {
  grossSalary: number; // 月薪
  yearEndBonus?: number; // 年终奖 (新增)
  insuranceBase: number; // 社保基数
  housingFundBase: number; // 公积金基数
  housingFundRate: number; // 公积金比例 (0.05 - 0.12)
  isBaseCapped: boolean; // 是否自动应用基数封顶/下限
  specialDeductions: number; // 专项附加扣除总额
  months: number; // 计算月数 (通常12)
}

export interface MonthResult {
  month: number;
  grossSalary: number;
  socialInsurance: {
    pension: number; // 养老
    medical: number; // 医疗
    unemployment: number; // 失业
    total: number;
  };
  housingFund: number; // 公积金
  preTaxDeductions: number; // 扣除合计 (社保+公积金)
  specialDeductions: number; // 专项附加扣除
  taxableIncomeCumulative: number; // 累计应纳税所得额
  taxRate: number; // 适用税率
  quickDeduction: number; // 速算扣除数
  taxCumulative: number; // 累计应纳税额
  taxMonthly: number; // 本月个税
  netIncome: number; // 税后收入
}

export interface AnnualResult {
  totalGross: number;
  totalTax: number;
  totalNet: number;
  totalSocialInsurance: number;
  totalHousingFund: number;
  monthlyData: MonthResult[];
  bonusData?: {
    amount: number;
    tax: number;
    net: number;
  };
}

export enum TaxBracketType {
  Low,
  Medium,
  High
}

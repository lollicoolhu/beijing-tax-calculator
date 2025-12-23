
import { TaxInput, AnnualResult, MonthResult } from '../types';
import { BEIJING_LIMITS, RATES, TAX_BRACKETS } from '../constants';

export const calculateTax = (input: TaxInput): AnnualResult => {
  const { 
    grossSalary, 
    yearEndBonus = 0,
    insuranceBase: rawInsBase, 
    housingFundBase: rawHouseBase, 
    housingFundRate, 
    specialDeductions, 
    isBaseCapped 
  } = input;

  // 1. Determine Bases
  // Logic: If capped, the UI usually handles the value update based on (Salary*12+Bonus)/12.
  // Here we strictly enforce limits if the flag is on.
  let insuranceBase = rawInsBase;
  let housingFundBase = rawHouseBase;

  if (isBaseCapped) {
    insuranceBase = Math.max(BEIJING_LIMITS.MIN_BASE_INSURANCE, Math.min(rawInsBase, BEIJING_LIMITS.MAX_BASE_INSURANCE));
    housingFundBase = Math.max(BEIJING_LIMITS.MIN_BASE_HOUSING, Math.min(rawHouseBase, BEIJING_LIMITS.MAX_BASE_HOUSING));
  }

  // 2. Calculate Monthly Fixed Deductions
  const pension = insuranceBase * RATES.PENSION;
  const medical = (insuranceBase * RATES.MEDICAL) + RATES.MEDICAL_FIXED;
  const unemployment = insuranceBase * RATES.UNEMPLOYMENT;
  const socialInsuranceTotal = pension + medical + unemployment;
  
  const housingFund = housingFundBase * (housingFundRate / 100);
  
  const totalDeductionsPreTax = socialInsuranceTotal + housingFund;

  const monthlyData: MonthResult[] = [];
  let cumulativeTaxPaid = 0;

  // 3. Loop 12 months for Comprehensive Income (Salary)
  for (let month = 1; month <= 12; month++) {
    // Cumulative Calculation
    const cumulativeGross = grossSalary * month;
    const cumulativeDeductions = totalDeductionsPreTax * month;
    const cumulativeSpecial = specialDeductions * month;
    const cumulativeThreshold = BEIJING_LIMITS.THRESHOLD * month;

    const cumulativeTaxableIncome = Math.max(0, cumulativeGross - cumulativeDeductions - cumulativeSpecial - cumulativeThreshold);

    // Find Tax Rate
    let appliedRate = 0.03;
    let quickDeduction = 0;

    for (const bracket of TAX_BRACKETS) {
      if (cumulativeTaxableIncome <= bracket.limit) {
        appliedRate = bracket.rate;
        quickDeduction = bracket.quick;
        break;
      }
    }

    const cumulativeTaxTotal = (cumulativeTaxableIncome * appliedRate) - quickDeduction;
    const currentMonthTax = Math.max(0, cumulativeTaxTotal - cumulativeTaxPaid);
    
    cumulativeTaxPaid += currentMonthTax;

    const netIncome = grossSalary - totalDeductionsPreTax - currentMonthTax;

    monthlyData.push({
      month,
      grossSalary,
      socialInsurance: {
        pension,
        medical,
        unemployment,
        total: socialInsuranceTotal
      },
      housingFund,
      preTaxDeductions: totalDeductionsPreTax,
      specialDeductions,
      taxableIncomeCumulative: cumulativeTaxableIncome,
      taxRate: appliedRate,
      quickDeduction,
      taxCumulative: cumulativeTaxTotal,
      taxMonthly: currentMonthTax,
      netIncome
    });
  }

  // 4. Calculate Year-End Bonus Tax (One-time Annual Bonus Method)
  // Formula: Find rate based on Bonus / 12, then Tax = Bonus * Rate - QuickDeduction
  let bonusTax = 0;
  if (yearEndBonus > 0) {
    const monthlyEquivalent = yearEndBonus / 12;
    let bonusRate = 0.03;
    let bonusQuick = 0;

    for (const bracket of TAX_BRACKETS) {
      if (monthlyEquivalent <= bracket.limit) {
        bonusRate = bracket.rate;
        bonusQuick = bracket.quick;
        break;
      }
    }
    bonusTax = (yearEndBonus * bonusRate) - bonusQuick;
  }
  const bonusNet = Math.max(0, yearEndBonus - bonusTax);

  // 5. Summarize Annual Data
  const totalGross = (grossSalary * 12) + yearEndBonus;
  const totalTax = monthlyData.reduce((acc, curr) => acc + curr.taxMonthly, 0) + bonusTax;
  const totalNet = monthlyData.reduce((acc, curr) => acc + curr.netIncome, 0) + bonusNet;
  const totalSocialInsurance = socialInsuranceTotal * 12;
  const totalHousingFund = housingFund * 12;

  return {
    totalGross,
    totalTax,
    totalNet,
    totalSocialInsurance,
    totalHousingFund,
    monthlyData,
    bonusData: yearEndBonus > 0 ? {
      amount: yearEndBonus,
      tax: bonusTax,
      net: bonusNet
    } : undefined
  };
};

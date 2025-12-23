import React from 'react';
import { AnnualResult, TaxInput } from '../types';
import { TAX_BRACKETS } from '../constants';
import { Calculator, CheckCircle2, TrendingDown, TrendingUp, Minus, Equal, Info } from 'lucide-react';

interface Props {
  result: AnnualResult;
  input: TaxInput;
}

const AnnualReconciliation: React.FC<Props> = ({ result, input }) => {
  // 1. Calculate Annual Totals for Verification
  // Note: Year-end bonus (if separately taxed) is NOT part of the "Comprehensive Income" settlement.
  // We must subtract it from totalGross to check the settlement logic for the salary part.
  const bonusAmount = input.yearEndBonus || 0;
  const comprehensiveGross = result.totalGross - bonusAmount;
  
  const annualExemption = 60000; // Standard 5000 * 12
  const annualSpecialDeductions = input.specialDeductions * 12;
  
  // Taxable Income Calculation
  // Formula: Gross(Salary) - 60k - Social/Fund - Special
  const calculatedTaxableIncome = Math.max(0, 
    comprehensiveGross - 
    annualExemption - 
    (result.totalSocialInsurance + result.totalHousingFund) - 
    annualSpecialDeductions
  );

  // 2. Determine Annual Tax Liability based on calculated taxable income
  let annualTaxRate = 0.03;
  let quickDeduction = 0;
  
  for (const bracket of TAX_BRACKETS) {
    if (calculatedTaxableIncome <= bracket.limit) {
      annualTaxRate = bracket.rate;
      quickDeduction = bracket.quick;
      break;
    }
  }

  const finalAnnualTaxLiability = (calculatedTaxableIncome * annualTaxRate) - quickDeduction;
  
  // 3. Compare with Pre-paid (Withheld) Tax
  // result.totalTax includes Bonus Tax. We must remove Bonus Tax to compare against Salary withholding.
  const bonusTax = result.bonusData ? result.bonusData.tax : 0;
  const taxWithheldForSalary = result.totalTax - bonusTax;
  
  // Diff < 0 means Refund, Diff > 0 means Payment Due
  // Using a small epsilon for float comparison
  const diff = finalAnnualTaxLiability - taxWithheldForSalary;
  const isRefund = diff < -0.01;
  const isDue = diff > 0.01;
  const amount = Math.abs(diff);

  const formatCurrency = (val: number) => `¥${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-6 py-4 border-b border-emerald-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-700" />
          <h3 className="text-lg font-bold text-emerald-900">年度汇算清缴预览 (Annual Tax Settlement)</h3>
        </div>
        <div className="text-xs font-medium px-2 py-1 bg-white/60 text-emerald-700 rounded-full border border-emerald-100">
           次年3月-6月申报
        </div>
      </div>

      <div className="p-6">
        {/* Result Badge */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex-1 space-y-1">
                <p className="text-sm text-gray-600">模拟个税APP年度汇算过程。如果您的月薪固定且预扣准确，通常结果为0。</p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                   <Info className="w-3 h-3" />
                   {bonusAmount > 0 ? '年终奖通常单独计税，不纳入综合所得汇算。此计算仅针对综合所得(工资薪金)。' : '若有未申报的专项附加扣除或年中收入波动，结果可能不同。'}
                </div>
            </div>
            
            <div className={`flex items-center gap-4 px-6 py-4 rounded-xl border-2 ${
                isRefund ? 'border-emerald-100 bg-emerald-50' : 
                isDue ? 'border-orange-100 bg-orange-50' : 
                'border-gray-100 bg-gray-50'
            }`}>
                <div className={`p-3 rounded-full ${
                    isRefund ? 'bg-emerald-200 text-emerald-700' : 
                    isDue ? 'bg-orange-200 text-orange-700' : 
                    'bg-gray-200 text-gray-600'
                }`}>
                    {isRefund ? <TrendingDown className="w-6 h-6" /> : 
                     isDue ? <TrendingUp className="w-6 h-6" /> : 
                     <CheckCircle2 className="w-6 h-6" />}
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                        {isRefund ? '预计退税 (Refund)' : isDue ? '预计补税 (Payment Due)' : '无需退补税 (Settled)'}
                    </p>
                    <p className={`text-2xl font-bold ${
                        isRefund ? 'text-emerald-600' : 
                        isDue ? 'text-orange-600' : 
                        'text-gray-700'
                    }`}>
                        {amount < 0.01 ? '¥0.00' : (isRefund ? `+${formatCurrency(amount)}` : `-${formatCurrency(amount)}`)}
                    </p>
                </div>
            </div>
        </div>

        {/* Calculation Details */}
        <div className="bg-gray-50/50 rounded-lg border border-gray-100 p-4 space-y-3 font-mono text-sm">
            <div className="flex justify-between items-center text-gray-900 font-semibold border-b border-gray-200 pb-2 mb-2">
                <span>计算项目 (综合所得)</span>
                <span>金额 (Amount)</span>
            </div>
            
            <div className="flex justify-between items-center text-gray-700">
                <span>年度综合收入 (Comprehensive Gross)</span>
                <span>{formatCurrency(comprehensiveGross)}</span>
            </div>

            <div className="flex justify-between items-center text-gray-600">
                <span className="flex items-center gap-2"><Minus className="w-3 h-3" /> 基本减除费用 (Standard Deduction)</span>
                <span>{formatCurrency(annualExemption)}</span>
            </div>

            <div className="flex justify-between items-center text-gray-600">
                <span className="flex items-center gap-2"><Minus className="w-3 h-3" /> 专项扣除 (Social Ins. + Fund)</span>
                <span>{formatCurrency(result.totalSocialInsurance + result.totalHousingFund)}</span>
            </div>

            <div className="flex justify-between items-center text-gray-600">
                <span className="flex items-center gap-2"><Minus className="w-3 h-3" /> 专项附加扣除 (Special Additional)</span>
                <span>{formatCurrency(annualSpecialDeductions)}</span>
            </div>

            <div className="border-t border-gray-200 my-2"></div>

            <div className="flex justify-between items-center text-indigo-800 font-semibold bg-indigo-50 p-2 rounded">
                <span className="flex items-center gap-2"><Equal className="w-3 h-3" /> 全年应纳税所得额 (Taxable Income)</span>
                <span>{formatCurrency(calculatedTaxableIncome)}</span>
            </div>

            <div className="flex justify-between items-center text-gray-700 px-2 pt-1">
                <span>× 适用税率 (Tax Rate)</span>
                <span>{(annualTaxRate * 100).toFixed(0)}%</span>
            </div>
            
            <div className="flex justify-between items-center text-gray-700 px-2">
                <span>- 速算扣除数 (Quick Deduction)</span>
                <span>{formatCurrency(quickDeduction)}</span>
            </div>

            <div className="border-t border-gray-200 my-2"></div>

            <div className="flex justify-between items-center font-bold text-gray-900 px-2">
                <span>= 年度应纳税额 (Liability)</span>
                <span>{formatCurrency(finalAnnualTaxLiability)}</span>
            </div>
             <div className="flex justify-between items-center text-gray-600 px-2">
                <span>- 已预缴税额 (Withheld for Salary)</span>
                <span>{formatCurrency(taxWithheldForSalary)}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AnnualReconciliation;
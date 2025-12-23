
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { calculateTax } from '../services/taxService';
import { TaxInput, AnnualResult } from '../types';
import { BEIJING_LIMITS } from '../constants';
import TaxBreakdownChart from './TaxBreakdownChart';
import AnnualReconciliation from './AnnualReconciliation';
import AIAdvisor from './AIAdvisor';
import { Settings2, Info, HelpCircle, Coins } from 'lucide-react';

// --- Helper Components ---

interface TooltipItem {
  label: string;
  value: string;
  highlight?: boolean;
}

// Use React.FC to properly type the component and its children
const TableTooltip: React.FC<{ children: React.ReactNode; title: string; items: TooltipItem[] }> = ({ children, title, items }) => {
  const [coords, setCoords] = useState<{x: number, y: number} | null>(null);

  const handleMouseEnter = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
        x: rect.left + rect.width / 2, 
        y: rect.top - 10 
    });
  };

  return (
    <>
      <div 
        className="inline-flex items-center gap-1 cursor-help border-b border-dotted border-gray-500 hover:border-indigo-600 transition-colors relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setCoords(null)}
      >
        {children}
      </div>
      {coords && createPortal(
        <div 
          className="fixed z-50 px-4 py-3 bg-gray-900 text-white text-xs rounded-lg shadow-xl border border-gray-700 pointer-events-none transition-opacity animate-in fade-in zoom-in-95 duration-200"
          style={{ 
            left: coords.x, 
            top: coords.y,
            transform: 'translate(-50%, -100%)',
            minWidth: '240px'
          }}
        >
            <div className="font-bold text-gray-100 mb-2 border-b border-gray-700 pb-2 flex justify-between items-center">
                <span>{title}</span>
            </div>
            <div className="space-y-1.5 font-mono">
                {items.map((item, i) => (
                    <div key={i} className={`flex justify-between gap-4 ${item.highlight ? 'pt-2 mt-1 border-t border-gray-700 font-bold text-yellow-400' : 'text-gray-300'}`}>
                        <span>{item.label}</span>
                        <span>{item.value}</span>
                    </div>
                ))}
            </div>
            <div 
                className="absolute left-1/2 -bottom-1.5 w-3 h-3 bg-gray-900 rotate-45 border-r border-b border-gray-700"
                style={{ transform: 'translateX(-50%) rotate(45deg)' }}
            />
        </div>,
        document.body
      )}
    </>
  );
};

// --- Main Component ---

const TaxCalculator: React.FC = () => {
  const [input, setInput] = useState<TaxInput>({
    grossSalary: 20000,
    yearEndBonus: 0,
    insuranceBase: 20000,
    housingFundBase: 20000,
    housingFundRate: 12,
    isBaseCapped: true,
    specialDeductions: 0,
    months: 12
  });

  const [result, setResult] = useState<AnnualResult | null>(null);

  useEffect(() => {
    if (input.isBaseCapped) {
      const annualIncome = (input.grossSalary * 12) + (input.yearEndBonus || 0);
      const averageMonthlyIncome = annualIncome / 12;

      const newInsBase = Math.max(
        BEIJING_LIMITS.MIN_BASE_INSURANCE, 
        Math.min(averageMonthlyIncome, BEIJING_LIMITS.MAX_BASE_INSURANCE)
      );
      
      const newHouseBase = Math.max(
        BEIJING_LIMITS.MIN_BASE_HOUSING, 
        Math.min(averageMonthlyIncome, BEIJING_LIMITS.MAX_BASE_HOUSING)
      );

      if (newInsBase !== input.insuranceBase || newHouseBase !== input.housingFundBase) {
        setInput(prev => ({
          ...prev,
          insuranceBase: parseFloat(newInsBase.toFixed(0)),
          housingFundBase: parseFloat(newHouseBase.toFixed(0))
        }));
      }
    }
  }, [input.grossSalary, input.yearEndBonus, input.isBaseCapped]);

  useEffect(() => {
    const calcResult = calculateTax(input);
    setResult(calcResult);
  }, [input]);

  const handleInputChange = (field: keyof TaxInput, value: number | boolean) => {
    setInput(prev => ({ ...prev, [field]: value }));
  };

  // Shared classes for high-visibility inputs
  const inputBaseClasses = "w-full pl-8 pr-3 py-2.5 border border-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base text-gray-900 font-bold shadow-sm bg-gray-50";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* LEFT COLUMN: Controls */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 sticky top-6">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <Settings2 className="w-5 h-5 text-indigo-700" />
            <h2 className="text-lg font-bold text-gray-900">计算参数 (Settings)</h2>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">税前月薪 (Gross Salary)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-900 font-black">¥</span>
                <input
                  type="number"
                  value={input.grossSalary}
                  onChange={(e) => handleInputChange('grossSalary', Number(e.target.value))}
                  className={inputBaseClasses}
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1 text-sm font-bold text-gray-900 mb-1.5">
                 <Coins className="w-4 h-4 text-gray-800" /> 年终奖 (Bonus) <span className="text-xs font-normal text-gray-500">(选填)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-900 font-black">¥</span>
                <input
                  type="number"
                  value={input.yearEndBonus || 0}
                  onChange={(e) => handleInputChange('yearEndBonus', Number(e.target.value))}
                  className={inputBaseClasses}
                />
              </div>
               {input.isBaseCapped && (
                 <p className="text-[11px] text-gray-700 mt-1 font-bold">
                   * 已开启自动封顶: 基数按(月薪+年终奖)/12计算
                 </p>
               )}
            </div>

            <div className="pt-2 border-t border-gray-100">
               <div className="flex items-center justify-between mb-2">
                 <label className="text-sm font-bold text-gray-900">社保基数 (Ins. Base)</label>
                 <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="cap" 
                      checked={input.isBaseCapped} 
                      onChange={(e) => handleInputChange('isBaseCapped', e.target.checked)}
                      className="w-4 h-4 text-indigo-700 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="cap" className="text-xs text-gray-900 font-bold cursor-pointer">自动封顶</label>
                 </div>
               </div>
               <div className="relative">
                <span className="absolute left-3 top-2 text-gray-900 font-black">¥</span>
                <input
                  type="number"
                  value={input.insuranceBase}
                  onChange={(e) => handleInputChange('insuranceBase', Number(e.target.value))}
                  className={`w-full pl-8 pr-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900 transition-all shadow-sm font-bold ${input.isBaseCapped ? 'bg-gray-200 text-gray-800' : 'bg-gray-50'}`}
                  readOnly={input.isBaseCapped}
                />
              </div>
              {input.isBaseCapped && (input.insuranceBase >= BEIJING_LIMITS.MAX_BASE_INSURANCE || input.insuranceBase <= BEIJING_LIMITS.MIN_BASE_INSURANCE) && (
                <p className="text-xs text-orange-800 mt-1.5 flex items-center gap-1 font-bold">
                  <Info className="w-3.5 h-3.5"/> 已按北京标准自动{input.insuranceBase >= BEIJING_LIMITS.MAX_BASE_INSURANCE ? '封顶' : '托底'}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">公积金基数 (Fund Base)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-900 font-black">¥</span>
                <input
                  type="number"
                  value={input.housingFundBase}
                  onChange={(e) => handleInputChange('housingFundBase', Number(e.target.value))}
                  className={`w-full pl-8 pr-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900 transition-all shadow-sm font-bold ${input.isBaseCapped ? 'bg-gray-200 text-gray-800' : 'bg-gray-50'}`}
                  readOnly={input.isBaseCapped}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">公积金比例 (Fund Rate)</label>
              <div className="bg-gray-100 p-3 rounded-lg border border-gray-300">
                <div className="flex items-center gap-4">
                    <input
                        type="range"
                        min="5"
                        max="12"
                        step="1"
                        value={input.housingFundRate}
                        onChange={(e) => handleInputChange('housingFundRate', Number(e.target.value))}
                        className="flex-1 h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-700"
                    />
                    <div className="flex items-center justify-center w-12 h-8 bg-indigo-700 text-white rounded font-bold text-sm shadow-sm">
                        {input.housingFundRate}%
                    </div>
                </div>
                <div className="flex justify-between text-xs text-gray-800 mt-1 px-1 font-bold">
                    <span>5%</span>
                    <span>12%</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100">
               <label className="block text-sm font-bold text-gray-900 mb-1.5">专项附加扣除 (Special Deductions)</label>
               <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-900 font-black">¥</span>
                <input
                  type="number"
                  value={input.specialDeductions}
                  onChange={(e) => handleInputChange('specialDeductions', Number(e.target.value))}
                  placeholder="如: 租金/房贷/子女"
                  className={inputBaseClasses}
                />
              </div>
              <p className="text-xs text-gray-700 mt-2 font-bold">
                * 每月扣除总额，包含房租、房贷、子女教育等。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Results */}
      <div className="lg:col-span-8">
        {result && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-gray-700 uppercase font-bold tracking-tight">年度总收入</p>
                <p className="text-xl font-black text-gray-900 mt-1">¥{(result.totalGross / 10000).toFixed(2)}万</p>
                <p className="text-xs text-gray-600 mt-1 font-bold">¥{result.totalGross.toLocaleString()}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-emerald-800 uppercase font-bold tracking-tight">年度到手</p>
                <p className="text-xl font-black text-emerald-700 mt-1">¥{(result.totalNet / 10000).toFixed(2)}万</p>
                <p className="text-xs text-emerald-600 mt-1 font-bold">¥{result.totalNet.toLocaleString()}</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-red-800 uppercase font-bold tracking-tight">年度个税</p>
                <p className="text-xl font-black text-red-700 mt-1">¥{result.totalTax.toLocaleString()}</p>
                <p className="text-xs text-red-600 mt-1 font-bold">实际税率: {((result.totalTax / result.totalGross) * 100).toFixed(1)}%</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-blue-800 uppercase font-bold tracking-tight">五险一金</p>
                <p className="text-xl font-black text-blue-700 mt-1">¥{(result.totalSocialInsurance + result.totalHousingFund).toLocaleString()}</p>
                <p className="text-xs text-blue-600 mt-1 font-bold">个人部分</p>
              </div>
            </div>

            {result.bonusData && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm shadow-sm">
                 <div className="flex items-center gap-2 text-amber-900 font-bold">
                   <Coins className="w-5 h-5 text-amber-700" />
                   包含年终奖 (单独计税): ¥{result.bonusData.amount.toLocaleString()}
                 </div>
                 <div className="flex gap-4">
                    <div className="text-amber-900">个税: <span className="font-black text-red-700">-¥{result.bonusData.tax.toFixed(2)}</span></div>
                    <div className="text-emerald-900">到手: <span className="font-black text-emerald-700">¥{result.bonusData.net.toFixed(2)}</span></div>
                 </div>
              </div>
            )}

            <TaxBreakdownChart data={result} />
            <AnnualReconciliation result={result} input={input} />
            <AIAdvisor taxResult={result} />

            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-900">月度明细 (Monthly Detail)</h3>
                    <div className="flex items-center gap-1 text-xs text-gray-700 font-bold">
                        <HelpCircle className="w-3.5 h-3.5" />
                        悬浮查看计算详情
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-800 font-bold border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-4 whitespace-nowrap">月份</th>
                                <th className="px-4 py-4 whitespace-nowrap">税前月薪</th>
                                <th className="px-4 py-4 whitespace-nowrap">社保(个人)</th>
                                <th className="px-4 py-4 whitespace-nowrap">公积金(个人)</th>
                                <th className="px-4 py-4 whitespace-nowrap">专项扣除</th>
                                <th className="px-4 py-4 whitespace-nowrap">累计应纳税</th>
                                <th className="px-4 py-4 whitespace-nowrap text-red-800">当月个税</th>
                                <th className="px-4 py-4 whitespace-nowrap text-emerald-800">税后收入</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {result.monthlyData.map((m) => {
                                const taxPaidPreviously = m.taxCumulative - m.taxMonthly;

                                const socialTooltipItems: TooltipItem[] = [
                                    { label: '养老保险 (8%)', value: `¥${m.socialInsurance.pension.toFixed(2)}` },
                                    { label: '医疗保险 (2%+3)', value: `¥${m.socialInsurance.medical.toFixed(2)}` },
                                    { label: '失业保险 (0.5%)', value: `¥${m.socialInsurance.unemployment.toFixed(2)}` },
                                    { label: '个人社保合计', value: `¥${m.socialInsurance.total.toFixed(2)}`, highlight: true }
                                ];

                                const taxTooltipItems: TooltipItem[] = [
                                    { label: '累计应纳税所得额', value: `¥${m.taxableIncomeCumulative.toLocaleString()}` },
                                    { label: '适用税率', value: `${(m.taxRate * 100).toFixed(0)}%` },
                                    { label: '速算扣除数', value: `- ¥${m.quickDeduction}` },
                                    { label: '累计应纳税额', value: `= ¥${m.taxCumulative.toFixed(2)}` },
                                    { label: '已缴税额', value: `- ¥${taxPaidPreviously.toFixed(2)}` },
                                    { label: '本月应缴', value: `¥${m.taxMonthly.toFixed(2)}`, highlight: true }
                                ];

                                const netIncomeTooltipItems: TooltipItem[] = [
                                    { label: '税前月薪', value: `¥${m.grossSalary.toLocaleString()}` },
                                    { label: '社保扣除', value: `- ¥${m.socialInsurance.total.toFixed(2)}` },
                                    { label: '公积金扣除', value: `- ¥${m.housingFund.toFixed(2)}` },
                                    { label: '个人所得税', value: `- ¥${m.taxMonthly.toFixed(2)}` },
                                    { label: '实发工资', value: `¥${m.netIncome.toFixed(2)}`, highlight: true }
                                ];

                                return (
                                    <tr key={m.month} className="hover:bg-indigo-50/30 transition-colors text-gray-900 font-bold">
                                        <td className="px-4 py-4 font-black">{m.month}月</td>
                                        <td className="px-4 py-4">¥{m.grossSalary.toLocaleString()}</td>
                                        <td className="px-4 py-4">
                                            <TableTooltip title={`${m.month}月 社保明细`} items={socialTooltipItems}>
                                                <span className="text-gray-900">¥{m.socialInsurance.total.toFixed(2)}</span>
                                            </TableTooltip>
                                        </td>
                                        <td className="px-4 py-4">¥{m.housingFund.toFixed(2)}</td>
                                        <td className="px-4 py-4">¥{m.specialDeductions.toLocaleString()}</td>
                                        <td className="px-4 py-4 text-gray-700 font-medium">¥{m.taxableIncomeCumulative.toLocaleString()}</td>
                                        <td className="px-4 py-4 font-black text-red-700">
                                            <TableTooltip title={`${m.month}月 个税计算`} items={taxTooltipItems}>
                                                <span>¥{m.taxMonthly.toFixed(2)}</span>
                                            </TableTooltip>
                                        </td>
                                        <td className="px-4 py-4 font-black text-emerald-700">
                                            <TableTooltip title={`${m.month}月 税后计算`} items={netIncomeTooltipItems}>
                                                <span>¥{m.netIncome.toFixed(2)}</span>
                                            </TableTooltip>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaxCalculator;

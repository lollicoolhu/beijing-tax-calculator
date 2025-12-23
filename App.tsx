import React from 'react';
import TaxCalculator from './components/TaxCalculator';
import { Landmark } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-indigo-700 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg border border-indigo-500">
               <Landmark className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">北京个税计算器 Pro</h1>
              <p className="text-indigo-100 text-sm">2024-2025 Standard</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <TaxCalculator />
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 text-center text-gray-600 text-sm py-6">
        <p>© 2024 Beijing IIT Calculator. Calculations are estimations for reference only.</p>
        <p className="mt-1">Latest Beijing Social Security Limits applied.</p>
      </footer>
    </div>
  );
}

export default App;
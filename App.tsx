import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, 
  TrendingDown, 
  TrendingUp, 
  Info, 
  Building2, 
  Leaf, 
  ArrowRight,
  BrainCircuit,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { SimulationState, ValuationMethod, CalculationResult } from './types';
import ValuationChart from './components/ValuationChart';
import { generateInvestmentAnalysis } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [inputs, setInputs] = useState<SimulationState>({
    rentalIncome: 1000000,
    operatingExpenses: 250000,
    baseExitCapRate: 5.0, // UK Yield
    method: ValuationMethod.MethodA,
    directDiscountPercent: 15,
    capRatePremium: 0.75,
  });

  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'calculator' | 'education'>('calculator');

  // --- Calculations ---
  const results: CalculationResult = useMemo(() => {
    const noi = inputs.rentalIncome - inputs.operatingExpenses;
    
    // Base Case TV = NOI / Base Cap Rate
    // Note: Cap Rate input as percentage (e.g. 5), so divide by 100
    const baseTV = noi / (inputs.baseExitCapRate / 100);
    
    let adjustedTV = 0;
    let finalExitCap = inputs.baseExitCapRate;

    if (inputs.method === ValuationMethod.MethodA) {
      // Method A: Direct Discount
      // TV_adj = TV_base * (1 - discount)
      const discountFactor = inputs.directDiscountPercent / 100;
      adjustedTV = baseTV * (1 - discountFactor);
    } else {
      // Method B: Cap Rate Adjustment
      // TV_adj = NOI / (Base Cap + Premium)
      finalExitCap = inputs.baseExitCapRate + inputs.capRatePremium;
      adjustedTV = noi / (finalExitCap / 100);
    }

    const difference = baseTV - adjustedTV;
    const percentChange = (difference / baseTV) * 100;

    return {
      noi,
      baseTV,
      adjustedTV,
      difference,
      percentChange,
      finalExitCap
    };
  }, [inputs]);

  // --- Handlers ---
  const handleInputChange = (field: keyof SimulationState, value: number | string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerateAI = async () => {
    setIsAnalyzing(true);
    setAiAnalysis("");
    try {
      const text = await generateInvestmentAnalysis(inputs, results);
      setAiAnalysis(text);
    } catch (e) {
      setAiAnalysis("Error analyzing data.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Helpers ---
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      
      {/* Header */}
      <header className="bg-emerald-900 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">GreenValuate UK</h1>
              <p className="text-emerald-300 text-xs uppercase tracking-wider font-medium">London Carbon Impact Analyzer</p>
            </div>
          </div>
          <nav className="flex space-x-4">
            <button 
              onClick={() => setActiveTab('calculator')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'calculator' ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800'}`}
            >
              Calculator
            </button>
            <button 
              onClick={() => setActiveTab('education')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'education' ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800'}`}
            >
              UK Methodology
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === 'calculator' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Inputs */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-6 text-slate-800">
                  <Calculator className="w-5 h-5 text-emerald-600" />
                  <h2 className="text-lg font-bold">Assumptions</h2>
                </div>

                {/* NOI Section */}
                <div className="space-y-4 mb-8">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Terminal Year Operations</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Projected Annual Rental Income</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-400">£</span>
                      <input 
                        type="number" 
                        value={inputs.rentalIncome}
                        onChange={(e) => handleInputChange('rentalIncome', Number(e.target.value))}
                        className="pl-7 w-full rounded-md border-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm py-2 border"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Annual Operating Expenses</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-400">£</span>
                      <input 
                        type="number" 
                        value={inputs.operatingExpenses}
                        onChange={(e) => handleInputChange('operatingExpenses', Number(e.target.value))}
                        className="pl-7 w-full rounded-md border-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm py-2 border"
                      />
                    </div>
                  </div>

                  <div className="bg-emerald-50 p-3 rounded-lg flex justify-between items-center border border-emerald-100">
                    <span className="text-sm font-medium text-emerald-900">Terminal NOI</span>
                    <span className="text-base font-bold text-emerald-700">{formatCurrency(results.noi)}</span>
                  </div>
                </div>

                {/* Valuation Parameters */}
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Valuation Parameters (London)</h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Base Exit Cap Rate / Yield (%)
                      <span className="ml-1 text-slate-400 font-normal text-xs">(Prime / Compliant Asset)</span>
                    </label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={inputs.baseExitCapRate}
                      onChange={(e) => handleInputChange('baseExitCapRate', Number(e.target.value))}
                      className="w-full rounded-md border-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm py-2 border px-3"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <label className="block text-sm font-medium text-slate-700 mb-3">Carbon Discount Method</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleInputChange('method', ValuationMethod.MethodA)}
                        className={`p-2 text-sm rounded-lg border text-center transition-all ${inputs.method === ValuationMethod.MethodA ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                      >
                        Method A: <br/><span className="text-xs font-normal opacity-90">Direct Discount</span>
                      </button>
                      <button
                        onClick={() => handleInputChange('method', ValuationMethod.MethodB)}
                        className={`p-2 text-sm rounded-lg border text-center transition-all ${inputs.method === ValuationMethod.MethodB ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                      >
                        Method B: <br/><span className="text-xs font-normal opacity-90">Yield Decompression</span>
                      </button>
                    </div>
                  </div>

                  {inputs.method === ValuationMethod.MethodA ? (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mt-2 animate-fadeIn">
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Liquidity Discount (%)
                        <span className="block text-xs text-slate-500 font-normal mt-0.5">Typical London "Brown Discount": 10% - 20%</span>
                      </label>
                      <input 
                        type="range" 
                        min="0" 
                        max="30" 
                        step="1"
                        value={inputs.directDiscountPercent}
                        onChange={(e) => handleInputChange('directDiscountPercent', Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      />
                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                        <span>0%</span>
                        <span className="font-bold text-emerald-700">{inputs.directDiscountPercent}%</span>
                        <span>30%</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mt-2 animate-fadeIn">
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Yield Premium (%)
                        <span className="block text-xs text-slate-500 font-normal mt-0.5">Basis points added to exit yield (Risk Premium)</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <input 
                          type="number" 
                          step="0.1"
                          value={inputs.capRatePremium}
                          onChange={(e) => handleInputChange('capRatePremium', Number(e.target.value))}
                          className="w-20 rounded-md border-slate-200 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm py-1 border px-2"
                        />
                        <span className="text-sm text-slate-600">+ {inputs.capRatePremium}% = <span className="font-bold">{results.finalExitCap.toFixed(2)}%</span> Exit Yield</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

               <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-xs text-slate-500">
                <div className="flex items-center gap-2 mb-2 font-semibold text-slate-700">
                  <Info className="w-4 h-4" />
                  Reference Data
                </div>
                Calculations influenced by <a href="https://www.gov.uk/government/publications/traded-carbon-values-used-for-modelling-purposes-2023/traded-carbon-values-used-for-modelling-purposes-2023" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">UK Govt Traded Carbon Values 2023 <ExternalLink className="w-3 h-3 ml-1" /></a>.
              </div>
            </div>

            {/* Center/Right: Dashboard */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Top KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-slate-100 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-500 mb-1">Base Case Terminal Value</h3>
                    <p className="text-3xl font-bold text-slate-900">{formatCurrency(results.baseTV)}</p>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-slate-500">
                    <Building2 className="w-4 h-4 mr-1" />
                    <span>Based on {inputs.baseExitCapRate}% Exit Yield</span>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                  <div>
                    <h3 className="text-sm font-medium text-emerald-800 mb-1">Carbon Adjusted Value</h3>
                    <p className="text-3xl font-bold text-emerald-700">{formatCurrency(results.adjustedTV)}</p>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-red-600 font-medium">
                    <TrendingDown className="w-4 h-4 mr-1" />
                    <span>{formatCurrency(results.difference)} ({results.percentChange.toFixed(1)}%) Impact</span>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <ValuationChart data={results} />

              {/* AI Analysis Section */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg font-bold text-slate-900">AI London Investment Analysis</h2>
                  </div>
                  <button
                    onClick={handleGenerateAI}
                    disabled={isAnalyzing}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAnalyzing ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      <>Generate Insight</>
                    )}
                  </button>
                </div>
                <div className="p-6 min-h-[150px]">
                  {aiAnalysis ? (
                    <div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-line">
                      {aiAnalysis}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 py-8">
                      <BrainCircuit className="w-12 h-12 mb-3 opacity-20" />
                      <p className="text-center text-sm">Click "Generate Insight" to utilize Gemini AI <br/>for a professional UK/London risk assessment.</p>
                      <p className="text-center text-xs text-slate-300 mt-2 max-w-md">Considers UK MEES Regulations & Govt Carbon Values</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* Education / Methodology Tab */
          <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Info className="w-6 h-6 text-emerald-600" />
                London Valuation & Carbon Logic
              </h2>
              
              <div className="space-y-8">
                <section>
                  <h3 className="text-lg font-semibold text-emerald-800 mb-3">1. NOI_terminal (Net Operating Income)</h3>
                  <p className="text-slate-600 leading-relaxed mb-4">
                    This represents the stable income capacity of the property in the year of sale (Year T). 
                    <br/><br/>
                    <strong className="text-slate-800">UK Context (MEES):</strong> In the UK, <strong>Minimum Energy Efficiency Standards (MEES)</strong> make it illegal to let properties with poor EPC ratings (currently F or G). By 2027/2030, targets may rise to EPC C or B. 
                    <br/>
                    Assets failing to meet these standards face significant <strong>void periods</strong> (vacancy) and high retrofit costs, directly impacting NOI.
                  </p>
                </section>

                <hr className="border-slate-100" />

                <section>
                  <h3 className="text-lg font-semibold text-emerald-800 mb-3">2. Exit Yield (Cap Rate)</h3>
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="flex-1">
                      <p className="text-slate-600 leading-relaxed mb-4">
                        The ratio used to convert income into price. In the UK, we often refer to this as the <strong>Yield</strong>.
                        <br/>
                        <code className="bg-slate-100 px-2 py-1 rounded text-sm font-mono text-emerald-700 mt-2 block w-fit">Price ≈ Annual NOI / Yield</code>
                      </p>
                      <ul className="list-disc list-inside text-slate-600 space-y-2 ml-2">
                        <li><strong>Sharper Yield (Low %):</strong> High demand, London Prime, EPC A/B.</li>
                        <li><strong>Softer Yield (High %):</strong> High risk, Secondary location, EPC D/E (Stranded Asset Risk).</li>
                      </ul>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100 text-sm text-emerald-800 md:w-64 flex-shrink-0">
                      <strong>Reference Data:</strong><br/>
                      See <a href="https://www.gov.uk/government/publications/traded-carbon-values-used-for-modelling-purposes-2023/traded-carbon-values-used-for-modelling-purposes-2023" target="_blank" className="underline hover:text-emerald-950">UK Govt Traded Carbon Values 2023</a> for official carbon pricing models used in policy appraisal.
                    </div>
                  </div>
                </section>

                <hr className="border-slate-100" />

                <section>
                  <h3 className="text-lg font-semibold text-emerald-800 mb-3">3. Comparison of Methods</h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white border border-slate-200 p-5 rounded-lg">
                      <h4 className="font-bold text-slate-900 mb-2">Method A: Direct Discount</h4>
                      <p className="text-sm text-slate-600 mb-3">Apply a percentage haircut to the final value (e.g., -15%).</p>
                      <div className="text-xs text-emerald-600 font-medium uppercase tracking-wide">Best For</div>
                      <p className="text-sm text-slate-500">Non-financial stakeholders. Often called the <strong>"Brown Discount"</strong> in the UK market.</p>
                    </div>
                    <div className="bg-white border border-slate-200 p-5 rounded-lg">
                      <h4 className="font-bold text-slate-900 mb-2">Method B: Yield Decompression</h4>
                      <p className="text-sm text-slate-600 mb-3">Increase the Exit Yield (e.g., 5.0% &rarr; 5.75%).</p>
                      <div className="text-xs text-emerald-600 font-medium uppercase tracking-wide">Best For</div>
                      <p className="text-sm text-slate-500">Institutional Investors. Reflects the risk premium required to hold a high-carbon asset.</p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
            
            <div className="flex justify-center">
              <button 
                onClick={() => setActiveTab('calculator')}
                className="flex items-center gap-2 text-emerald-700 font-medium hover:text-emerald-800 transition-colors"
              >
                Return to Calculator <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">© 2024 GreenValuate UK. Estimates based on London market assumptions.</p>
          <div className="flex flex-col sm:flex-row items-center gap-4 text-xs text-slate-400">
             <a href="https://www.gov.uk/government/publications/traded-carbon-values-used-for-modelling-purposes-2023/traded-carbon-values-used-for-modelling-purposes-2023" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 flex items-center gap-1">
               UK Govt Carbon Values <ExternalLink className="w-3 h-3" />
             </a>
             <div className="flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>Inputs are sensitive to market conditions</span>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
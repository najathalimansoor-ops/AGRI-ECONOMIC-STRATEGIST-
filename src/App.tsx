import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  Calendar, 
  Droplets, 
  Users, 
  Sprout, 
  ArrowRight, 
  ChevronRight, 
  CheckCircle2, 
  IndianRupee,
  BarChart3,
  Truck,
  Leaf,
  Info,
  User,
  ShieldCheck,
  Search,
  FileText,
  Wallet,
  Settings,
  LayoutDashboard,
  CloudRain,
  Sun,
  Thermometer,
  Wind,
  Warehouse,
  Zap
} from 'lucide-react';
import { cn } from './lib/utils';
import { 
  analyzeFarmerData, 
  getMandiArbitrage, 
  matchGovSchemes, 
  calculateCarbonCredits, 
  generateCreditScore,
  getWeatherData,
  getDemandForecast,
  getCollectiveSellingInfo,
  getStorageStrategy,
  getInputOptimization,
  type FarmerData, 
  type AnalysisResult 
} from './services/agriService';
import { 
  type FarmerProfile, 
  type MandiPrice, 
  type GovScheme, 
  type CarbonStats, 
  type CreditScore,
  type WeatherData,
  type DemandForecast,
  type CollectiveSellingInfo,
  type StorageStrategy,
  type InputOptimization
} from './types';
import ReactMarkdown from 'react-markdown';

const STANDARDS: Record<string, { yield: number; price: number }> = {
  'Coconut': { yield: 6000, price: 53 },
  'Pepper': { yield: 800, price: 707 },
  'Cardamom': { yield: 250, price: 1800 },
  'Rubber': { yield: 1200, price: 160 },
  'Coffee': { yield: 1000, price: 350 },
  'Ginger': { yield: 15000, price: 120 },
};

type Tab = 'audit' | 'business' | 'profile';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('audit');
  const [profile, setProfile] = useState<FarmerProfile>(() => {
    const saved = localStorage.getItem('farmer_profile');
    return saved ? JSON.parse(saved) : {
      name: '',
      location: 'Wayanad, Kerala',
      farmSize: 1,
      soilType: 'Laterite',
      primaryCrops: ['Coconut'],
      historicalYields: {},
      lastUpdated: new Date().toISOString()
    };
  });

  const [data, setData] = useState<FarmerData>({
    crop: profile.primaryCrops[0] || 'Coconut',
    acreage: profile.farmSize,
    yield: 0,
    lastFertilizerDate: '',
    irrigationSchedule: 'Weekly',
    laborCost: 0,
    fertilizerCost: 0,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Business Hub States
  const [mandiPrices, setMandiPrices] = useState<MandiPrice[]>([]);
  const [govSchemes, setGovSchemes] = useState<GovScheme[]>([]);
  const [carbonStats, setCarbonStats] = useState<CarbonStats | null>(null);
  const [creditScore, setCreditScore] = useState<CreditScore | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([]);
  const [collectiveInfo, setCollectiveInfo] = useState<CollectiveSellingInfo | null>(null);
  const [storageStrategy, setStorageStrategy] = useState<StorageStrategy | null>(null);
  const [inputOptimization, setInputOptimization] = useState<InputOptimization | null>(null);
  const [schemeQuery, setSchemeQuery] = useState('');
  const [isLoadingBusiness, setIsLoadingBusiness] = useState(false);

  useEffect(() => {
    localStorage.setItem('farmer_profile', JSON.stringify(profile));
    // Fetch weather data whenever location changes
    const fetchWeather = async () => {
      try {
        const weather = await getWeatherData(profile.location, profile.soilType);
        setWeatherData(weather);
      } catch (err) {
        console.error('Weather fetch failed:', err);
      }
    };
    fetchWeather();
  }, [profile.location, profile.soilType]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const analysis = await analyzeFarmerData(data, profile);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze data.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchBusinessData = async () => {
    setIsLoadingBusiness(true);
    try {
      const [mandi, carbon, credit, demand, collective, storage, inputs] = await Promise.all([
        getMandiArbitrage(data.crop, profile.location),
        calculateCarbonCredits(profile),
        generateCreditScore(profile, result),
        getDemandForecast(profile.location),
        getCollectiveSellingInfo(data.crop, profile.location),
        getStorageStrategy(data.crop, standard.price),
        getInputOptimization(data, weatherData)
      ]);
      setMandiPrices(mandi);
      setCarbonStats(carbon);
      setCreditScore(credit);
      setDemandForecasts(demand);
      setCollectiveInfo(collective);
      setStorageStrategy(storage);
      setInputOptimization(inputs);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingBusiness(false);
    }
  };

  const handleSchemeSearch = async () => {
    if (!schemeQuery) return;
    setIsLoadingBusiness(true);
    try {
      const schemes = await matchGovSchemes(schemeQuery, profile);
      setGovSchemes(schemes);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingBusiness(false);
    }
  };

  const standard = STANDARDS[data.crop] || { yield: 0, price: 0 };
  const currentRevenue = data.yield * data.acreage * standard.price;
  const potentialRevenue = standard.yield * data.acreage * standard.price;
  const yieldGap = Math.max(0, standard.yield - data.yield);
  const lostIncome = yieldGap * data.acreage * standard.price;
  const logisticsSavings = currentRevenue * 0.18;

  return (
    <div className="min-h-screen bg-[#E6E6E6] text-[#151619] font-sans selection:bg-[#FF4444] selection:text-white">
      {/* Header */}
      <header className="bg-[#151619] text-white py-4 px-8 flex items-center justify-between border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FF4444] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(255,68,68,0.4)]">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight uppercase">Agri-Economic Strategist</h1>
            <p className="text-[9px] text-[#8E9299] font-mono tracking-[2px] uppercase">KAU 2026 Profit Optimization Engine</p>
          </div>
        </div>
        
        <nav className="flex items-center bg-white/5 rounded-full p-1 border border-white/10">
          <button 
            onClick={() => setActiveTab('audit')}
            className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2",
              activeTab === 'audit' ? "bg-[#FF4444] text-white" : "text-[#8E9299] hover:text-white"
            )}
          >
            <LayoutDashboard className="w-3 h-3" />
            Audit
          </button>
          <button 
            onClick={() => setActiveTab('business')}
            className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2",
              activeTab === 'business' ? "bg-[#FF4444] text-white" : "text-[#8E9299] hover:text-white"
            )}
          >
            <TrendingUp className="w-3 h-3" />
            Business
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2",
              activeTab === 'profile' ? "bg-[#FF4444] text-white" : "text-[#8E9299] hover:text-white"
            )}
          >
            <User className="w-3 h-3" />
            Profile
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-4 text-[10px] font-mono text-[#8E9299]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            {profile.name || 'Guest Farmer'}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'audit' && (
            <motion.div 
              key="audit"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Input Panel */}
              <section className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#D1D1D1]">
                  <div className="flex items-center gap-2 mb-6">
                    <Info className="w-4 h-4 text-[#8E9299]" />
                    <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#8E9299]">Audit Parameters</h2>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Select Crop</label>
                      <select 
                        className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20 transition-all"
                        value={data.crop}
                        onChange={(e) => setData({ ...data, crop: e.target.value })}
                      >
                        {Object.keys(STANDARDS).map(crop => (
                          <option key={crop} value={crop}>{crop}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Acreage</label>
                        <input 
                          type="number"
                          className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20 transition-all"
                          value={data.acreage}
                          onChange={(e) => setData({ ...data, acreage: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Current Yield</label>
                        <input 
                          type="number"
                          className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20 transition-all"
                          value={data.yield}
                          onChange={(e) => setData({ ...data, yield: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <button 
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className={cn(
                        "w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-2",
                        isAnalyzing 
                          ? "bg-[#151619] text-[#8E9299] cursor-not-allowed" 
                          : "bg-[#FF4444] text-white hover:bg-[#E63E3E] active:scale-[0.98] shadow-[0_10px_20px_rgba(255,68,68,0.2)]"
                      )}
                    >
                      {isAnalyzing ? "Analyzing..." : "Run Profit Audit"}
                    </button>
                  </div>
                </div>

                {/* Baseline Stats */}
                <div className="bg-[#151619] rounded-2xl p-6 text-white space-y-6">
                  <div className="flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-[#FF4444]" />
                    <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#8E9299]">Yield Baseline</h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-[10px] font-mono text-[#8E9299] mb-1 uppercase">
                        <span>Current</span>
                        <span>{data.yield} kg/acre</span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, (data.yield / standard.yield) * 100)}%` }}
                          className="h-full bg-[#FF4444]"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-[#8E9299] uppercase">
                      <span>Standard</span>
                      <span>{standard.yield} kg/acre</span>
                    </div>
                  </div>
                </div>

                {/* Weather Alerts */}
                {weatherData && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#D1D1D1] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CloudRain className="w-4 h-4 text-[#FF4444]" />
                        <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-[#8E9299]">Weather Alerts</h2>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] font-mono text-[#8E9299]">
                        <div className="flex items-center gap-1">
                          <Thermometer className="w-3 h-3" />
                          {weatherData.temp}°C
                        </div>
                        <div className="flex items-center gap-1">
                          <Droplets className="w-3 h-3" />
                          {weatherData.humidity}%
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {weatherData.alerts.map((alert, i) => (
                        <div 
                          key={i} 
                          className={cn(
                            "p-3 rounded-xl border flex gap-3",
                            alert.severity === 'High' ? "bg-red-50 border-red-100" : "bg-blue-50 border-blue-100"
                          )}
                        >
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                            alert.severity === 'High' ? "bg-red-100" : "bg-blue-100"
                          )}>
                            {alert.type === 'Monsoon-Safe' ? <Sun className="w-4 h-4 text-orange-600" /> : <CloudRain className="w-4 h-4 text-blue-600" />}
                          </div>
                          <div>
                            <div className="flex items-center justify-between mb-0.5">
                              <p className={cn(
                                "text-[10px] font-bold uppercase tracking-wider",
                                alert.severity === 'High' ? "text-red-600" : "text-blue-600"
                              )}>{alert.type}</p>
                              <span className="text-[8px] font-mono text-[#8E9299]">Valid until {new Date(alert.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="text-xs font-bold text-[#151619] leading-tight mb-1">{alert.message}</p>
                            <p className="text-[10px] text-[#8E9299] leading-tight">{alert.recommendation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Audit Results */}
              <section className="lg:col-span-8">
                <AnimatePresence mode="wait">
                  {!result ? (
                    <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white/50 rounded-3xl border-2 border-dashed border-[#D1D1D1]">
                      <BarChart3 className="w-12 h-12 text-[#8E9299] mb-4" />
                      <h3 className="text-lg font-bold">Audit Pending</h3>
                      <p className="text-[#8E9299] text-sm">Run the audit to see your profit snapshot.</p>
                    </div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                      <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="p-6 bg-[#F5F5F5] rounded-2xl">
                            <p className="text-[10px] font-mono font-bold uppercase text-[#8E9299]">Current Revenue</p>
                            <p className="text-3xl font-bold">₹{currentRevenue.toLocaleString()}</p>
                          </div>
                          <div className="p-6 bg-[#151619] text-white rounded-2xl">
                            <p className="text-[10px] font-mono font-bold uppercase text-[#8E9299]">Potential Revenue</p>
                            <p className="text-3xl font-bold text-[#FF4444]">₹{potentialRevenue.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-[#FF4444] text-white rounded-3xl p-8">
                        <h2 className="text-sm font-bold uppercase tracking-widest mb-4">Malayalam Summary</h2>
                        <div className="text-lg leading-relaxed">
                          <ReactMarkdown>{result.malayalamSummary}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            </motion.div>
          )}

          {activeTab === 'business' && (
            <motion.div 
              key="business"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold uppercase tracking-tight">Business Management Hub</h2>
                <button 
                  onClick={fetchBusinessData}
                  disabled={isLoadingBusiness}
                  className="px-4 py-2 bg-[#151619] text-white rounded-xl text-[10px] font-mono font-bold uppercase tracking-widest hover:bg-[#FF4444] transition-all"
                >
                  {isLoadingBusiness ? 'Refreshing...' : 'Refresh Market Data'}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Mandi Arbitrage */}
                <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                      <Truck className="w-4 h-4 text-blue-600" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-widest">Mandi Arbitrage (Price Predictor)</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {mandiPrices.length > 0 ? mandiPrices.map((m, i) => (
                      <div key={i} className="p-4 bg-[#F5F5F5] rounded-xl border border-[#D1D1D1] hover:border-[#FF4444] transition-all group">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-xs font-bold uppercase">{m.market}</p>
                          <span className="text-[9px] font-mono text-[#8E9299]">{m.distance}km</span>
                        </div>
                        <p className="text-xl font-bold text-[#151619]">₹{m.price}</p>
                        <p className="text-[10px] text-[#8E9299] mt-2 leading-tight">{m.recommendation}</p>
                      </div>
                    )) : (
                      <div className="col-span-3 py-12 text-center text-[#8E9299] text-sm font-mono">
                        Click Refresh to fetch latest Mandi prices.
                      </div>
                    )}
                  </div>
                </div>

                {/* Credit Score */}
                <div className="bg-[#151619] text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF4444]/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#FF4444] rounded-lg flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-widest">Farm Health Score</h3>
                  </div>
                  
                  {creditScore ? (
                    <div className="text-center space-y-4">
                      <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-[#FF4444] text-3xl font-bold">
                        {creditScore.score}
                      </div>
                      <div>
                        <p className="text-[10px] font-mono text-[#8E9299] uppercase">Credit Grade</p>
                        <p className="text-2xl font-bold text-[#FF4444]">{creditScore.grade}</p>
                      </div>
                      <div className="space-y-2 text-left">
                        {creditScore.factors.map((f, i) => (
                          <div key={i} className="flex items-center gap-2 text-[10px] text-[#8E9299]">
                            <CheckCircle2 className="w-3 h-3 text-green-500" />
                            {f}
                          </div>
                        ))}
                      </div>
                      <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-mono font-bold uppercase transition-all">
                        Download Certificate
                      </button>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-[#8E9299] text-sm font-mono">
                      Audit history required.
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Gov Schemes */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
                        <FileText className="w-4 h-4 text-purple-600" />
                      </div>
                      <h3 className="text-sm font-bold uppercase tracking-widest">Gov Scheme Auto-Matcher</h3>
                    </div>
                  </div>

                  <div className="flex gap-2 mb-6">
                    <input 
                      type="text"
                      placeholder="e.g., Drip irrigation for coconut..."
                      className="flex-1 bg-[#F5F5F5] border border-[#D1D1D1] rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20"
                      value={schemeQuery}
                      onChange={(e) => setSchemeQuery(e.target.value)}
                    />
                    <button 
                      onClick={handleSchemeSearch}
                      className="p-2 bg-[#151619] text-white rounded-xl hover:bg-[#FF4444] transition-all"
                    >
                      <Search className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {govSchemes.map((s, i) => (
                      <div key={i} className="p-4 bg-[#F5F5F5] rounded-xl border border-[#D1D1D1]">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-xs font-bold uppercase">{s.title}</h4>
                          <span className="text-[10px] font-bold text-green-600">{s.subsidyAmount}</span>
                        </div>
                        <p className="text-[11px] text-[#8E9299] mb-3">{s.description}</p>
                        <div className="p-3 bg-white rounded-lg border border-[#D1D1D1] text-[10px] font-mono text-[#151619]">
                          <p className="font-bold mb-1 uppercase text-[#8E9299]">Application Draft:</p>
                          {s.applicationDraft}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Carbon Credits */}
                <div className="bg-[#151619] text-white rounded-3xl p-8 shadow-xl">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <Leaf className="w-4 h-4 text-green-500" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-widest">Carbon Credit Wallet</h3>
                  </div>

                  {carbonStats ? (
                    <div className="space-y-8">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-[10px] font-mono text-[#8E9299] uppercase mb-1">Biomass Est.</p>
                          <p className="text-xl font-bold">{carbonStats.biomassEstimate} Tons</p>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-[10px] font-mono text-[#8E9299] uppercase mb-1">Carbon Credits</p>
                          <p className="text-xl font-bold">{carbonStats.carbonCredits} MTCO2e</p>
                        </div>
                      </div>

                      <div className="p-6 bg-green-500/10 border border-green-500/20 rounded-2xl text-center">
                        <p className="text-[10px] font-mono text-green-500 uppercase mb-1">Passive Income Potential</p>
                        <p className="text-4xl font-bold text-green-500">₹{carbonStats.potentialEarnings.toLocaleString()}</p>
                        <p className="text-[9px] text-green-500/60 mt-2 uppercase tracking-widest">Based on 2026 Voluntary Carbon Markets</p>
                      </div>

                      <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                        <Wallet className="w-5 h-5 text-[#8E9299]" />
                        <p className="text-[10px] text-[#8E9299] leading-tight">
                          Your plantation acts as a carbon sink. Maintain tree cover to qualify for direct payouts.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 text-center text-[#8E9299] text-sm font-mono">
                      Satellite data pending...
                    </div>
                  )}
                </div>
              </div>

              {/* Strategy & Optimization */}
              <div className="space-y-8">
                {/* Demand Forecast */}
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-orange-600" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-widest">Hyperlocal Demand Forecasting (2026)</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {demandForecasts.length > 0 ? demandForecasts.map((d, i) => (
                      <div key={i} className="p-5 rounded-2xl bg-[#F5F5F5] border border-[#D1D1D1] hover:border-[#FF4444] transition-all group">
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="font-bold text-[#151619]">{d.crop}</h4>
                          <span className={cn(
                            "text-[9px] font-mono px-2 py-0.5 rounded-full uppercase font-bold",
                            d.demandLevel === 'High' ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                          )}>{d.demandLevel} Demand</span>
                        </div>
                        <p className="text-[10px] text-[#8E9299] mb-4 leading-relaxed">{d.reason}</p>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-[#FF4444] bg-[#FF4444]/5 p-2 rounded-lg">
                          <Zap className="w-3 h-3" />
                          {d.suggestedAction}
                        </div>
                        {d.festivalImpact && (
                          <div className="mt-3 text-[9px] font-mono text-purple-600 uppercase flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {d.festivalImpact} Impact
                          </div>
                        )}
                      </div>
                    )) : (
                      <div className="col-span-4 py-12 text-center text-[#8E9299] text-sm font-mono">
                        Forecast data pending...
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Collective Selling */}
                  <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-blue-600" />
                      </div>
                      <h3 className="text-sm font-bold uppercase tracking-widest">Virtual FPO (Collective Selling)</h3>
                    </div>

                    {collectiveInfo ? (
                      <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                          <div className="p-4 bg-[#F5F5F5] rounded-2xl border border-[#D1D1D1] text-center">
                            <p className="text-[9px] font-mono text-[#8E9299] uppercase mb-1">Group Size</p>
                            <p className="text-xl font-bold">{collectiveInfo.groupSize} Farmers</p>
                          </div>
                          <div className="p-4 bg-[#F5F5F5] rounded-2xl border border-[#D1D1D1] text-center">
                            <p className="text-[9px] font-mono text-[#8E9299] uppercase mb-1">Total Volume</p>
                            <p className="text-xl font-bold">{collectiveInfo.totalVolume}</p>
                          </div>
                          <div className="p-4 bg-green-50 rounded-2xl border border-green-100 text-center">
                            <p className="text-[9px] font-mono text-green-600 uppercase mb-1">Price Gain</p>
                            <p className="text-xl font-bold text-green-600">+{collectiveInfo.potentialPriceIncrease}</p>
                          </div>
                        </div>

                        <div className="p-5 bg-[#151619] rounded-2xl text-white">
                          <p className="text-[10px] font-mono text-[#8E9299] uppercase mb-3 tracking-widest">Negotiation Strategy</p>
                          <ul className="space-y-3">
                            {collectiveInfo.negotiationPoints.map((p, i) => (
                              <li key={i} className="text-xs flex items-start gap-3">
                                <div className="w-5 h-5 rounded-full bg-[#FF4444]/20 flex items-center justify-center shrink-0">
                                  <div className="w-1.5 h-1.5 bg-[#FF4444] rounded-full" />
                                </div>
                                {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-[#8E9299] text-sm font-mono">
                        Collective data pending...
                      </div>
                    )}
                  </div>

                  {/* Storage Strategy */}
                  <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                        <Warehouse className="w-4 h-4 text-orange-600" />
                      </div>
                      <h3 className="text-sm font-bold uppercase tracking-widest">Smart Storage & Release</h3>
                    </div>

                    {storageStrategy ? (
                      <div className="space-y-6">
                        <div className="p-6 bg-orange-50 border border-orange-100 rounded-2xl flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-mono text-orange-600 uppercase mb-1">Recommendation</p>
                            <p className="text-2xl font-bold text-[#151619]">{storageStrategy.recommendation}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-mono text-green-600 uppercase mb-1">Net Potential Gain</p>
                            <p className="text-2xl font-bold text-green-600">+{storageStrategy.expectedPriceIncrease}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-[#F5F5F5] rounded-2xl border border-[#D1D1D1]">
                            <p className="text-[9px] font-mono text-[#8E9299] uppercase mb-1">Storage Cost</p>
                            <p className="text-lg font-bold text-red-600">-{storageStrategy.storageCostEstimate}</p>
                          </div>
                          <div className="p-4 bg-[#F5F5F5] rounded-2xl border border-[#D1D1D1]">
                            <p className="text-[9px] font-mono text-[#8E9299] uppercase mb-1">Nearby Facility</p>
                            <p className="text-lg font-bold">{storageStrategy.nearbyStorageAvailable ? 'Available' : 'None Found'}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono text-[#8E9299] uppercase mb-3">Risk Assessment</p>
                          <div className="flex flex-wrap gap-2">
                            {storageStrategy.riskFactors.map((r, i) => (
                              <span key={i} className="px-3 py-1 bg-white border border-[#D1D1D1] rounded-full text-[10px] font-bold text-[#8E9299]">
                                {r}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-[#8E9299] text-sm font-mono">
                        Storage data pending...
                      </div>
                    )}
                  </div>
                </div>

                {/* Input Optimization */}
                {inputOptimization && (
                  <div className="bg-[#151619] text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-green-500/5 rounded-full -mr-32 -mb-32 blur-3xl" />
                    
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                          <Zap className="w-4 h-4 text-green-500" />
                        </div>
                        <h3 className="text-sm font-bold uppercase tracking-widest">Input Cost Optimization Engine</h3>
                      </div>
                      <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-xl">
                        <p className="text-[9px] font-mono text-green-500 uppercase">Estimated Savings</p>
                        <p className="text-xl font-bold text-green-500">{inputOptimization.costSavingsEstimate}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-[#8E9299] uppercase tracking-widest">
                          <Droplets className="w-3 h-3" />
                          Precision Fertilizer Plan
                        </div>
                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                          <p className="text-sm font-bold mb-1">{inputOptimization.fertilizer.type}</p>
                          <p className="text-xs text-[#8E9299] mb-4">{inputOptimization.fertilizer.quantity}</p>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-green-400 bg-green-400/5 p-2 rounded-lg">
                            <Calendar className="w-3 h-3" />
                            {inputOptimization.fertilizer.timing}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-[10px] font-mono text-[#8E9299] uppercase tracking-widest">
                          <ShieldCheck className="w-3 h-3" />
                          Targeted Pesticide Plan
                        </div>
                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                          <p className="text-sm font-bold mb-1">{inputOptimization.pesticide.type}</p>
                          <p className="text-xs text-[#8E9299] mb-4">{inputOptimization.pesticide.quantity}</p>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-green-400 bg-green-400/5 p-2 rounded-lg">
                            <Calendar className="w-3 h-3" />
                            {inputOptimization.pesticide.timing}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/10 flex items-center gap-3 text-[10px] text-[#8E9299]">
                      <Info className="w-4 h-4" />
                      <p className="uppercase tracking-wider">{inputOptimization.soilHealthImpact}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D1D1D1]">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 bg-[#151619] rounded-xl flex items-center justify-center">
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-bold uppercase tracking-tight">Farmer Profile Settings</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Farmer Name</label>
                    <input 
                      type="text"
                      className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Enter your name"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Farm Location (District, Kerala)</label>
                    <input 
                      type="text"
                      className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Total Acreage</label>
                      <input 
                        type="number"
                        className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20"
                        value={profile.farmSize}
                        onChange={(e) => setProfile({ ...profile, farmSize: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Soil Type</label>
                      <select 
                        className="w-full bg-[#F5F5F5] border border-[#D1D1D1] rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF4444]/20"
                        value={profile.soilType}
                        onChange={(e) => setProfile({ ...profile, soilType: e.target.value })}
                      >
                        <option value="Laterite">Laterite</option>
                        <option value="Alluvial">Alluvial</option>
                        <option value="Red Soil">Red Soil</option>
                        <option value="Forest Soil">Forest Soil</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono font-bold uppercase text-[#8E9299] mb-1.5">Primary Crops</label>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(STANDARDS).map(crop => (
                        <button 
                          key={crop}
                          onClick={() => {
                            const crops = profile.primaryCrops.includes(crop)
                              ? profile.primaryCrops.filter(c => c !== crop)
                              : [...profile.primaryCrops, crop];
                            setProfile({ ...profile, primaryCrops: crops });
                          }}
                          className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase transition-all border",
                            profile.primaryCrops.includes(crop)
                              ? "bg-[#FF4444] border-[#FF4444] text-white"
                              : "bg-white border-[#D1D1D1] text-[#8E9299] hover:border-[#FF4444]"
                          )}
                        >
                          {crop}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#D1D1D1]">
                    <p className="text-[10px] font-mono text-[#8E9299] uppercase mb-4">Profile Synchronization</p>
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl border border-green-100">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5 text-green-600" />
                        <span className="text-xs font-bold text-green-600 uppercase">Local Storage Active</span>
                      </div>
                      <span className="text-[9px] font-mono text-green-600">Last Sync: {new Date(profile.lastUpdated).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-7xl mx-auto px-8 py-12 border-t border-[#D1D1D1] mt-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#151619] rounded flex items-center justify-center">
            <BarChart3 className="w-3 h-3 text-white" />
          </div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8E9299]">Agri-Economic Strategist v2.0</span>
        </div>
        <div className="text-[10px] font-mono text-[#8E9299]">
          © 2026 Kerala Agricultural University. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}

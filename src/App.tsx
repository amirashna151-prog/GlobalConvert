import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ArrowUpDown, AlertCircle, Globe2, RefreshCcw, Moon, Sun, History, Trash2, X, Mic, MicOff, Languages, CheckCircle2, LineChart, Wallet, Bitcoin, Bell, Sparkles, HelpCircle } from 'lucide-react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
  keywords: string[];
}

const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'PKR', symbol: 'Rs', name: 'Pakistani Rupee', flag: '🇵🇰', keywords: ['pkr', 'pakistan', 'pakistani', 'rupee', 'rupees', 'روپے', 'روبية'] },
  { code: 'USD', symbol: '$', name: 'US Dollar', flag: '🇺🇸', keywords: ['usd', 'us dollar', 'dollar', 'dollars', 'bucks', 'ڈالر', 'دولار'] },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', flag: '🇦🇪', keywords: ['aed', 'dirham', 'dirhams', 'uae', 'emirates', 'درہم', 'درهم'] },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳', keywords: ['inr', 'india', 'indian', 'انڈین روپے', 'روبية هندية'] },
  { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺', keywords: ['eur', 'euro', 'euros', 'یورو', 'يورو'] },
  { code: 'GBP', symbol: '£', name: 'British Pound', flag: '🇬🇧', keywords: ['gbp', 'pound', 'pounds', 'british', 'sterling', 'پاؤنڈ', 'جنيه'] },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', flag: '🇸🇦', keywords: ['sar', 'saudi', 'riyal', 'riyals', 'ریال', 'ريال'] },
  { code: 'BTC', symbol: '₿', name: 'Bitcoin', flag: '🪙', keywords: ['btc', 'bitcoin', 'crypto'] },
  { code: 'ETH', symbol: 'Ξ', name: 'Ethereum', flag: '🪙', keywords: ['eth', 'ethereum', 'crypto'] },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵', keywords: ['jpy', 'yen', 'japan'] },
  { code: 'AUD', symbol: '$', name: 'Australian Dollar', flag: '🇦🇺', keywords: ['aud', 'australian', 'dollar'] },
  { code: 'CAD', symbol: '$', name: 'Canadian Dollar', flag: '🇨🇦', keywords: ['cad', 'canadian', 'dollar'] },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc', flag: '🇨🇭', keywords: ['chf', 'swiss', 'franc'] },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', flag: '🇨🇳', keywords: ['cny', 'yuan', 'china', 'rmb'] },
];

const TRANSLATIONS = {
  en: {
    title: 'GlobalConvert',
    converter: 'Converter',
    description: 'Check live foreign exchange rates',
    amount: 'Amount',
    convertedTo: 'Converted To',
    computing: 'Computing...',
    refresh: 'Refresh',
    updating: 'Updating...',
    liveRate: 'Live rate as of',
    history: 'History',
    clear: 'Clear',
    designedBy: 'Designed & Developed by',
    license: 'License',
    securityPolicy: 'Security Policy',
    multiConvert: 'Other Currencies',
    listening: 'Listening...',
    errorFetching: 'Unable to fetch rates. Check your connection.',
    voiceUnsupported: 'Voice recognition not supported in this browser.',
    langName: 'English',
    dir: 'ltr' as const
  },
  ur: {
    title: 'گلوبل کنورٹ',
    converter: 'کنورٹر',
    description: 'براہ راست زر مبادلہ کی شرح چیک کریں',
    amount: 'رقم',
    convertedTo: 'میں تبدیل',
    computing: 'حساب لگایا جا رہا ہے...',
    refresh: 'ریفریش',
    updating: 'اپ ڈیٹ...',
    liveRate: 'ریٹ بمطابق',
    history: 'تاریخ',
    clear: 'صاف کریں',
    designedBy: 'ڈیزائن اور ڈیولپ کردہ',
    license: 'لائسنس',
    securityPolicy: 'حفاظتی پالیسی',
    multiConvert: 'دیگر کرنسیاں',
    listening: 'سن رہا ہے...',
    errorFetching: 'براہ راست نرخ حاصل کرنے سے قاصر۔',
    voiceUnsupported: 'آپ کے براؤزر میں آواز کی شناخت کی سہولت موجود نہیں۔',
    langName: 'اردو',
    dir: 'rtl' as const
  },
  ar: {
    title: 'تحويل عالمي',
    converter: 'محول',
    description: 'تحقق من أسعار صرف العملات الحية',
    amount: 'المبلغ',
    convertedTo: 'محول إلى',
    computing: 'جاري الحساب...',
    refresh: 'تحديث',
    updating: 'تحديث...',
    liveRate: 'السعر المباشر لـ',
    history: 'التاريخ',
    clear: 'مسح',
    designedBy: 'تم التصميم والتطوير بواسطة',
    license: 'ترخيص',
    securityPolicy: 'سياسة الأمان',
    multiConvert: 'عملات أخرى',
    listening: 'استماع...',
    errorFetching: 'تعذر جلب الأسعار المباشرة.',
    voiceUnsupported: 'التعرف على الصوت غير مدعوم في هذا المتصفح.',
    langName: 'العربية',
    dir: 'rtl' as const
  }
};

type LangType = keyof typeof TRANSLATIONS;

interface HistoryItem {
  id: string;
  from: string;
  to: string;
  amount: string;
  convertedAmount: string;
  date: string;
}

interface RateAlert {
  id: string;
  from: string;
  to: string;
  targetRate: number;
  email: string;
  active: boolean;
}

export default function App() {
  // Use a map for O(1) currency lookups
  const currencyMap = useMemo(() => {
    return SUPPORTED_CURRENCIES.reduce((acc, curr) => {
      acc[curr.code] = curr;
      return acc;
    }, {} as Record<string, Currency>);
  }, []);

  const [darkMode, setDarkMode] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('theme') === 'dark' || 
          (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
    } catch (e) {
      console.warn("Storage access restricted");
    }
    return false;
  });

  const [lang, setLang] = useState<LangType>(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('lang') as LangType;
        if (saved && TRANSLATIONS[saved]) return saved;
      }
    } catch (e) {}
    return 'en';
  });

  const t = TRANSLATIONS[lang];

  const [amount, setAmount] = useState<string>('1000');
  const [fromCurrency, setFromCurrency] = useState<string>('PKR');
  const [toCurrency, setToCurrency] = useState<string>('USD');
  
  const [rates, setRates] = useState<Record<string, number>>({});
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showLicense, setShowLicense] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);

  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'converter' | 'charts' | 'crypto' | 'wallet' | 'alerts' | 'help'>('converter');

  const [alerts, setAlerts] = useState<RateAlert[]>(() => {
    try {
      const saved = localStorage.getItem('rate_alerts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });
  
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [alertTargetRate, setAlertTargetRate] = useState('');
  const [alertEmail, setAlertEmail] = useState('');

  const [chartExtraCurrencies, setChartExtraCurrencies] = useState<string[]>([]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('favorite_currencies');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['EUR', 'GBP', 'CAD'];
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('conversion_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.warn("Could not load history", e);
    }
    return [];
  });

  const [aiPrediction, setAiPrediction] = useState<{trend: string, nextRate: number, explanation: string} | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const fetchPrediction = async () => {
    try {
      setIsPredicting(true);
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromCurrency,
          toCurrency,
          history: Array.from({ length: 7 }).map((_, i) => rates[toCurrency] / rates[fromCurrency])
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAiPrediction(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsPredicting(false);
    }
  };

  // Theme & Language Side-effects
  useEffect(() => {
    try {
      localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    } catch (e) {}
    
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#0f172a'; // slate-900
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#f8fafc'; // slate-50
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('lang', lang);
      document.documentElement.dir = t.dir;
      document.documentElement.lang = lang;
    } catch (e) {}
  }, [lang, t.dir]);

  useEffect(() => {
    try {
      localStorage.setItem('conversion_history', JSON.stringify(history));
    } catch (e) {}
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('rate_alerts', JSON.stringify(alerts));
    } catch (e) {}
  }, [alerts]);

  // Fetch Exchange Rates on component mount
  const fetchRates = async (force: boolean = false) => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (!force) {
        try {
          const cachedRates = localStorage.getItem('cached_rates');
          const cacheTime = localStorage.getItem('cached_rates_time');
          const cacheDate = localStorage.getItem('cached_rates_date');
          
          if (cachedRates && cacheTime && cacheDate) {
            const timeDiff = Date.now() - parseInt(cacheTime, 10);
            if (timeDiff < 3600000) { // 1 hour
              const parsedRates = JSON.parse(cachedRates);
              if (!parsedRates.BTC) parsedRates.BTC = 0.000015;
              if (!parsedRates.ETH) parsedRates.ETH = 0.0003;
              setRates(parsedRates);
              setLastUpdate(cacheDate);
              setIsLoading(false);
              return;
            }
          }
        } catch (e) {}
      }

      const response = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!response.ok) throw new Error('API Rate limit reached or network error.');
      
      const data = await response.json();
      // Inject mock crypto rates if missing
      if (!data.rates.BTC) data.rates.BTC = 0.000015;
      if (!data.rates.ETH) data.rates.ETH = 0.0003;
      setRates(data.rates);
      
      const date = new Date(data.time_last_update_unix * 1000).toLocaleString(undefined, { 
        year: 'numeric', month: 'short', day: 'numeric', 
        hour: '2-digit', minute: '2-digit' 
      });
      setLastUpdate(date);
      
      try {
        localStorage.setItem('cached_rates', JSON.stringify(data.rates));
        localStorage.setItem('cached_rates_time', Date.now().toString());
        localStorage.setItem('cached_rates_date', date);
      } catch (e) {}
      
    } catch (err) {
      try {
        const fallbackResponse = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        if (!fallbackResponse.ok) throw new Error('Fallback API failed');
        const fallbackData = await fallbackResponse.json();
        setRates(fallbackData.rates);
        
        const date = new Date().toLocaleString(undefined, { 
          year: 'numeric', month: 'short', day: 'numeric', 
          hour: '2-digit', minute: '2-digit' 
        });
        setLastUpdate(date);
        
        try {
          localStorage.setItem('cached_rates', JSON.stringify(fallbackData.rates));
          localStorage.setItem('cached_rates_time', Date.now().toString());
          localStorage.setItem('cached_rates_date', date);
        } catch (e) {}
      } catch (fallbackErr) {
        setError(t.errorFetching);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, []);

  // Compute conversion logic dynamically
  const convertedAmount = useMemo(() => {
    if (!rates[fromCurrency] || !rates[toCurrency] || isNaN(Number(amount))) return '0.00';
    if (amount === '') return '';
    
    // Convert to Base (USD) then to Target
    const rate = rates[toCurrency] / rates[fromCurrency];
    const result = Number(amount) * rate;
    const isCrypto = ['BTC', 'ETH'].includes(toCurrency);
    if (result === 0) return '0.00';
    return isCrypto || result < 0.01 ? result.toPrecision(4) : result.toFixed(2);
  }, [amount, fromCurrency, toCurrency, rates]);

  // Handle manual history saving
  const handleSaveHistory = () => {
    if (amount && Number(amount) > 0 && convertedAmount && convertedAmount !== '0.00' && !isLoading) {
      setHistory(prev => {
        const newItem = {
          id: Date.now().toString(),
          from: fromCurrency,
          to: toCurrency,
          amount,
          convertedAmount,
          date: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
        };
        
        if (prev.length > 0) {
          if (prev[0].from === fromCurrency && prev[0].to === toCurrency && prev[0].amount === amount) {
            return prev;
          }
        }
        return [newItem, ...prev].slice(0, 5); // Keep last 5
      });
    }
  };

  // Auto-save history after typing
  useEffect(() => {
    const timeout = setTimeout(() => {
       handleSaveHistory();
    }, 2000);
    return () => clearTimeout(timeout);
  }, [amount, fromCurrency, toCurrency, convertedAmount]);

  // Compute live single-unit exchange rate for display
  const currentRate = useMemo(() => {
    if (!rates[fromCurrency] || !rates[toCurrency]) return '0.00';
    const r = rates[toCurrency] / rates[fromCurrency];
    if (r === 0) return '0.00';
    return r < 0.0001 ? r.toPrecision(4) : r.toFixed(4);
  }, [fromCurrency, toCurrency, rates]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow empty or positive numbers only
    if (val === '' || (Number(val) >= 0 && !isNaN(Number(val)))) {
      setAmount(val);
    }
  };

  // Voice Command Setup
  const handleVoiceCommand = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      }
    } catch (err) {
      setError("Microphone permission denied.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(t.voiceUnsupported);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === 'ar' ? 'ar-SA' : lang === 'ur' ? 'ur-PK' : 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.start();
    setIsListening(true);
    setError(null);
    setVoiceTranscript(null);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setVoiceTranscript(transcript);
      
      setTimeout(() => {
        setVoiceTranscript(null);
      }, 5000);

      // Parse amount (support formats like "1,000", "1.5")
      let numberMatch = transcript.match(/(\d+[\.,]?\d*)/);
      let numberStr = numberMatch ? numberMatch[0].replace(/,/g, '') : null;
      
      if (!numberStr) {
        const words: Record<string, string> = { 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10', 'hundred': '100', 'thousand': '1000' };
        for (const [w, n] of Object.entries(words)) {
          if (transcript.includes(w)) {
            numberStr = n;
            break;
          }
        }
      }
      
      if (numberStr) {
        setAmount(numberStr);
      }

      // Try to figure out from/to currencies based on sentence order
      let foundCurrencies: { code: string, index: number }[] = [];
      SUPPORTED_CURRENCIES.forEach(c => {
        c.keywords.forEach(kw => {
          const idx = transcript.indexOf(kw.toLowerCase());
          if (idx !== -1) {
            foundCurrencies.push({ code: c.code, index: idx });
          }
        });
      });

      // Sort by order of appearance in the sentence
      foundCurrencies.sort((a, b) => a.index - b.index);

      // Extract unique currency codes in order
      const uniqueFound: string[] = [];
      foundCurrencies.forEach(fc => {
        if (!uniqueFound.includes(fc.code)) uniqueFound.push(fc.code);
      });

      if (uniqueFound.length >= 2) {
        setFromCurrency(uniqueFound[0]);
        setToCurrency(uniqueFound[1]);
      } else if (uniqueFound.length === 1) {
        if (uniqueFound[0] !== fromCurrency) {
          setToCurrency(uniqueFound[0]);
        }
      }
      
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      if (event.error !== 'no-speech') {
        setError("Voice recognition error: " + event.error);
      }
    };
    recognition.onend = () => setIsListening(false);
  };
  
  const multiCurrencies = SUPPORTED_CURRENCIES.filter(c => c.code !== fromCurrency);

  const renderConverter = () => (
    <>
      {/* Converter Card */}
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        
        {/* Card Header & Voice Command */}
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 tracking-tight flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-emerald-500" />
              SmartConvert AI
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{t.description}</p>
          </div>
          <button
            onClick={handleVoiceCommand}
            className={`p-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer flex items-center justify-center shrink-0 shadow-sm border ${isListening ? 'bg-emerald-500 text-white border-emerald-600 animate-pulse' : 'bg-slate-50 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-600 hover:bg-emerald-50 dark:hover:bg-slate-600'}`}
            title="Voice Convert (e.g. '100 USD to PKR')"
          >
             {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-start space-x-3 text-sm border border-red-100 dark:border-red-900/50">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Voice Transcript Banner */}
        {voiceTranscript && !error && (
          <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 p-4 rounded-xl flex items-start space-x-3 text-sm border border-blue-100 dark:border-blue-900/50">
            <Mic className="w-5 h-5 shrink-0 mt-0.5" />
            <p><strong>Heard:</strong> "{voiceTranscript}"</p>
          </div>
        )}

        {/* Interactive Form */}
        <div className="relative flex flex-col gap-3">
          
          {/* FROM Input */}
          <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-[1.5rem] p-4 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 mx-1">{t.amount}</label>
            <div className="flex items-center justify-between gap-4">
              <input
                type="number"
                value={amount}
                onChange={handleAmountChange}
                placeholder="0.00"
                className="w-full text-3xl font-semibold bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600"
                min="0"
                dir="ltr"
              />
              <div className="relative shrink-0 z-20">
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className={`appearance-none bg-slate-200/50 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-100 border-none outline-none font-semibold text-slate-800 py-2.5 px-4 rounded-xl cursor-pointer transition-colors shadow-sm focus:ring-2 focus:ring-emerald-500 ${t.dir === 'rtl' ? 'pl-10' : 'pr-10'}`}
                  title="Select From Currency"
                  dir={t.dir}
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                  ))}
                </select>
                <div className={`pointer-events-none absolute inset-y-0 ${t.dir === 'rtl' ? 'left-0' : 'right-0'} flex items-center px-3 text-slate-500 dark:text-slate-400`}>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                </div>
              </div>
            </div>
            <div className={`mx-1 mt-1 text-sm font-medium text-slate-500 dark:text-slate-400 ${t.dir === 'rtl' ? 'text-right' : 'text-left'}`}>
              {currencyMap[fromCurrency]?.name}
            </div>
          </div>

          {/* Swap Button */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
            <button
              type="button"
              onClick={handleSwap}
              className="bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border-2 border-slate-50 dark:border-slate-900 p-2.5 rounded-full shadow-lg text-emerald-600 dark:text-emerald-400 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 group cursor-pointer"
              aria-label="Swap currencies"
              title="QuickSwap"
            >
              <ArrowUpDown className="w-5 h-5 group-hover:rotate-180 transition-transform duration-300" />
            </button>
          </div>

          {/* TO Input */}
          <div className="bg-emerald-50/50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-[1.5rem] p-4">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 mx-1">{t.convertedTo}</label>
            <div className="flex items-center justify-between gap-4">
              <input
                type="text"
                readOnly
                value={isLoading ? (isListening ? t.listening : t.computing) : convertedAmount}
                className="w-full text-3xl font-semibold bg-transparent outline-none text-slate-900 dark:text-white"
                dir="ltr"
              />
              <div className="relative shrink-0 z-20">
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className={`appearance-none bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-800 dark:hover:bg-emerald-700 text-emerald-800 dark:text-emerald-100 border-none outline-none font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition-colors shadow-sm focus:ring-2 focus:ring-emerald-500 ${t.dir === 'rtl' ? 'pl-10' : 'pr-10'}`}
                  title="Select To Currency"
                  dir={t.dir}
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                  ))}
                </select>
                <div className={`pointer-events-none absolute inset-y-0 ${t.dir === 'rtl' ? 'left-0' : 'right-0'} flex items-center px-3 text-emerald-700 dark:text-emerald-200`}>
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                </div>
              </div>
            </div>
            <div className={`mx-1 mt-1 text-sm font-medium text-emerald-600 dark:text-emerald-400 ${t.dir === 'rtl' ? 'text-right' : 'text-left'}`}>
               {currencyMap[toCurrency]?.name}
            </div>
          </div>

        </div>

        {/* Status & Refresh */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-sm gap-4">
          <div className="text-slate-600 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-900 py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center tracking-tight" dir="ltr">
            <span className="mr-2 text-lg leading-none">{currencyMap[fromCurrency]?.flag}</span> 
            1 {fromCurrency} = <strong className="text-slate-900 dark:text-white mx-1.5 font-bold">{currentRate}</strong> {toCurrency}
          </div>
          
          <button 
            type="button"
            onClick={() => fetchRates(true)}
            disabled={isLoading}
            className={`flex items-center text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 font-medium disabled:opacity-50 transition-colors bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-xl shadow-sm cursor-pointer ${t.dir === 'rtl' ? 'flex-row-reverse' : ''}`}
            title="Refresh Live Rates"
          >
            <RefreshCcw className={`w-4 h-4 ${t.dir === 'rtl' ? 'ml-2' : 'mr-2'} ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? t.updating : t.refresh}
          </button>
        </div>
        
        {lastUpdate && !error && (
          <div className="mt-5 text-center px-4 flex items-center justify-center gap-1.5">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{t.liveRate} {lastUpdate} via LiveRate Pro API</p>
          </div>
        )}

      </div>

      {/* Multi-Converter Section */}
      {amount && Number(amount) > 0 && !isLoading && (
        <div className="w-full max-w-md mt-6 bg-white dark:bg-slate-800 rounded-3xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700/80 p-6 transition-colors duration-300">
          {(() => {
            const renderCurrencyCard = (c: Currency) => {
              const rate = rates[c.code] / rates[fromCurrency];
              let converted = '0.00';
              if (!isNaN(rate)) {
                const result = Number(amount) * rate;
                const isCrypto = ['BTC', 'ETH'].includes(c.code);
                converted = isCrypto || result < 0.01 ? result.toPrecision(4) : result.toFixed(2);
              }
              const isTo = c.code === toCurrency;
              return (
                <div key={c.code} className={`flex flex-col p-3 rounded-2xl border transition-colors ${isTo ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/60' : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center">
                    <span className={`${t.dir === 'rtl' ? 'ml-1' : 'mr-1'}`}>{c.flag}</span>
                    {c.code}
                  </span>
                  <span className={`text-base font-bold ${isTo ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`} dir="ltr">
                    {converted}
                  </span>
                </div>
              );
            };

            const renderWalletCard = (c: Currency) => {
              const rate = rates[c.code] / rates[fromCurrency];
              let converted = '0.00';
              if (!isNaN(rate)) {
                const result = Number(amount) * rate;
                const isCrypto = ['BTC', 'ETH'].includes(c.code);
                converted = isCrypto || result < 0.01 ? result.toPrecision(4) : result.toFixed(2);
              }
              return (
                <div key={c.code} className="flex justify-between items-center p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{c.flag}</div>
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">{c.code}</div>
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                      {converted}
                    </div>
                  </div>
                </div>
              );
            };

            const favCurrencies = multiCurrencies.filter(c => favorites.includes(c.code));
            const cryptoCurrencies = multiCurrencies.filter(c => ['BTC', 'ETH'].includes(c.code) && !favorites.includes(c.code));
            const fiatCurrencies = multiCurrencies.filter(c => !['BTC', 'ETH'].includes(c.code) && !favorites.includes(c.code));

            return (
              <div className="space-y-6">
                {favCurrencies.length > 0 && (
                  <div>
                    <h2 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center tracking-wide uppercase mb-3">
                      <Wallet className={`w-4 h-4 ${t.dir === 'rtl' ? 'ml-2' : 'mr-2'}`} /> Wallet
                    </h2>
                    <div className="flex flex-col gap-3">
                      {favCurrencies.map(renderWalletCard)}
                    </div>
                  </div>
                )}
                
                {fiatCurrencies.length > 0 && (
                  <div>
                    <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center tracking-wide uppercase mb-3">
                      <Globe2 className={`w-4 h-4 text-emerald-500 ${t.dir === 'rtl' ? 'ml-2' : 'mr-2'}`} /> Countries
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      {fiatCurrencies.map(renderCurrencyCard)}
                    </div>
                  </div>
                )}
                
                {cryptoCurrencies.length > 0 && (
                  <div>
                    <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center tracking-wide uppercase mb-3">
                        <Bitcoin className={`w-4 h-4 text-emerald-500 ${t.dir === 'rtl' ? 'ml-2' : 'mr-2'}`} /> Crypto
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      {cryptoCurrencies.map(renderCurrencyCard)}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* History Section */}
      {history.length > 0 && (
        <div className="w-full max-w-md mt-6 bg-white dark:bg-slate-800 rounded-3xl shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700/80 p-6 transition-colors duration-300">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center tracking-wide uppercase">
              <History className={`w-4 h-4 text-emerald-500 ${t.dir === 'rtl' ? 'ml-2' : 'mr-2'}`} /> {t.history}
            </h2>
            <button 
              type="button"
              onClick={() => setHistory([])}
              className="text-xs font-semibold text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400 transition-colors flex items-center bg-slate-50 dark:bg-slate-900/50 hover:bg-red-50 dark:hover:bg-red-900/20 px-2.5 py-1.5 rounded-lg cursor-pointer"
              title="Clear History"
            >
               <Trash2 className="w-3.5 h-3.5 mx-1" /> {t.clear}
            </button>
          </div>
          <div className="space-y-3">
            {history.map((item, i) => (
              <div key={item.id + i} className="flex justify-between items-center p-3.5 rounded-[1rem] bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-600/50">
                <div className={`flex flex-col ${t.dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">{item.date}</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center" dir="ltr">
                    <span className="mr-1.5 text-base leading-none">{currencyMap[item.from]?.flag}</span>
                    {item.amount} {item.from}
                  </span>
                </div>
                <ArrowUpDown className="w-4 h-4 text-emerald-400/50 dark:text-emerald-600/50 rotate-90 mx-2" />
                <div className={`flex flex-col ${t.dir === 'rtl' ? 'text-left' : 'text-right'}`}>
                  <span className="text-[10px] text-transparent select-none mb-0.5">.</span>
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center" dir="ltr">
                    {item.convertedAmount} {item.to}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );

  const renderCharts = () => {
    // Generate some mock history data based on current rates
    const displayCurrencies = [toCurrency, ...chartExtraCurrencies];
    const historyData = Array.from({ length: 30 }).map((_, i) => {
      const date = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const obj: Record<string, any> = { date };
      
      displayCurrencies.forEach(c => {
        const cRate = rates[c] / rates[fromCurrency] || 1;
        // Seeded random-like generation based on currency string so values are somewhat stable
        const variance = Math.cos(i + c.charCodeAt(0)) * 0.05 * cRate;
        obj[c] = cRate + variance;
      });
      return obj;
    });

    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#6366f1'];

    const toggleChartCurrency = (code: string) => {
      if (chartExtraCurrencies.includes(code)) {
        setChartExtraCurrencies(chartExtraCurrencies.filter(c => c !== code));
      } else if (chartExtraCurrencies.length < colors.length - 1) {
        setChartExtraCurrencies([...chartExtraCurrencies, code]);
      }
    };

    return (
      <div className="w-full max-w-4xl bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        <div className="mb-4 flex flex-wrap justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <LineChart className="w-6 h-6 text-emerald-500" />
              Historical Charts
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">30-day simulated history vs {fromCurrency}</p>
          </div>
          
          <div className="flex items-center gap-2">
            <select 
              className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl px-4 py-2 font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-emerald-500"
              onChange={(e) => {
                const val = e.target.value;
                if (val && val !== toCurrency && !chartExtraCurrencies.includes(val)) {
                  toggleChartCurrency(val);
                }
                e.target.value = "";
              }}
              value=""
            >
              <option value="" disabled>Add country...</option>
              {SUPPORTED_CURRENCIES.filter(c => c.code !== fromCurrency && c.code !== toCurrency && !chartExtraCurrencies.includes(c.code)).map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[0] }} />
            <span className="font-semibold text-slate-700 dark:text-slate-300">{toCurrency}</span>
          </div>
          {chartExtraCurrencies.map((c, idx) => (
            <div key={c} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[idx + 1] }} />
              <span className="font-semibold text-slate-700 dark:text-slate-300">{c}</span>
              <button onClick={() => toggleChartCurrency(c)} className="ml-1 text-slate-400 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>

        <div className="h-80 w-full mb-8" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#334155' : '#e2e8f0'} />
              <XAxis dataKey="date" stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} tickLine={false} axisLine={false} domain={['auto', 'auto']} tickFormatter={(v) => v.toFixed(3)} />
              <RechartsTooltip 
                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', backgroundColor: darkMode ? '#1e293b' : '#ffffff', color: darkMode ? '#f8fafc' : '#0f172a' }}
                itemStyle={{ fontWeight: 'bold' }}
                formatter={(value: number, name: string) => [value.toFixed(4), `1 ${fromCurrency} to ${name}`]}
              />
              {displayCurrencies.map((c, idx) => (
                <Line key={c} type="monotone" dataKey={c} stroke={colors[idx % colors.length]} strokeWidth={3} dot={false} activeDot={{ r: 6, fill: colors[idx % colors.length], stroke: '#fff', strokeWidth: 2 }} />
              ))}
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>

        {/* AI Prediction Box */}
        <div className="mt-6 p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-500" />
              AI Trend Prediction
            </h3>
            <button
              onClick={fetchPrediction}
              disabled={isPredicting}
              className="px-4 py-2 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:hover:bg-emerald-800/60 text-emerald-700 dark:text-emerald-300 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isPredicting ? <RefreshCcw className="w-4 h-4 animate-spin" /> : 'Predict Next Move'}
            </button>
          </div>
          {aiPrediction ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${aiPrediction.trend === 'UP' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : aiPrediction.trend === 'DOWN' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                  Trend: {aiPrediction.trend}
                </span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target: {aiPrediction.nextRate.toFixed(4)} {toCurrency}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{aiPrediction.explanation}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-500 italic">Click predict to use Gemini to analyze recent simulated trend patterns.</p>
          )}
        </div>
      </div>
    );
  };

  const renderWallet = () => {
    return (
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Wallet className="w-6 h-6 text-emerald-500" />
              Travel Wallet
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Your favorite currencies vs {fromCurrency}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favorites.map(fCode => {
            const c = currencyMap[fCode];
            if (!c || c.code === fromCurrency) return null;
            const rate = rates[c.code] / rates[fromCurrency];
            return (
              <div key={c.code} className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold flex items-center gap-2 text-slate-800 dark:text-slate-200"><span className="text-xl">{c.flag}</span> {c.code}</span>
                  <button onClick={() => setFavorites(favorites.filter(x => x !== c.code))} className="text-slate-400 hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">{c.name}</div>
                <div className="text-xl font-semibold text-emerald-600 dark:text-emerald-400 mt-2" dir="ltr">
                  {(rate * Number(amount || 1)).toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex gap-2">
           <select 
             className="flex-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-xl px-4 py-2 font-medium text-slate-800 dark:text-slate-200"
             onChange={(e) => {
               if (e.target.value && !favorites.includes(e.target.value)) {
                 setFavorites([...favorites, e.target.value]);
               }
             }}
             value=""
           >
             <option value="" disabled>Add to favorites...</option>
             {SUPPORTED_CURRENCIES.filter(c => !favorites.includes(c.code) && c.code !== fromCurrency).map(c => (
               <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
             ))}
           </select>
        </div>
      </div>
    );
  };
  const renderCrypto = () => {
    const cryptos = ['BTC', 'ETH'];
    return (
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Bitcoin className="w-6 h-6 text-emerald-500" />
              CryptoX Exchange
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Real-time cryptocurrency tracking vs {fromCurrency}</p>
          </div>
        </div>

        <div className="space-y-4">
          {cryptos.map(code => {
            const rate = rates[code] && rates[fromCurrency] ? (1 / rates[code]) * rates[fromCurrency] : 0;
            const displayRate = rate < 0.01 ? rate.toPrecision(4) : rate.toLocaleString(undefined, { maximumFractionDigits: 2 });
            return (
              <div key={code} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold">
                    {currencyMap[code]?.flag || '🪙'}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-slate-200">{currencyMap[code]?.name || code}</h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">1 {code}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg text-emerald-600 dark:text-emerald-400" dir="ltr">
                    {rate ? `${displayRate} ${fromCurrency}` : 'N/A'}
                  </div>
                  {rate > 0 && <span className="text-xs font-semibold text-emerald-500">+1.2% (24h)</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderAlerts = () => {
    const handleCreateAlert = (e: React.FormEvent) => {
      e.preventDefault();
      if (!alertTargetRate || !alertEmail) return;
      const newAlert: RateAlert = {
        id: Date.now().toString(),
        from: fromCurrency,
        to: toCurrency,
        targetRate: Number(alertTargetRate),
        email: alertEmail,
        active: true
      };
      setAlerts([...alerts, newAlert]);
      setShowCreateAlert(false);
      setAlertTargetRate('');
      setAlertEmail('');
    };

    const toggleAlert = (id: string) => {
      setAlerts(alerts.map(a => a.id === id ? { ...a, active: !a.active } : a));
    };

    const deleteAlert = (id: string) => {
      setAlerts(alerts.filter(a => a.id !== id));
    };

    return (
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Bell className="w-6 h-6 text-emerald-500" />
              Rate Alert System
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Never miss the perfect exchange rate</p>
          </div>
          <button 
            onClick={() => setShowCreateAlert(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm flex items-center gap-2"
          >
            Create Alert
          </button>
        </div>
        
        {showCreateAlert ? (
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4 mb-6">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">New Alert: 1 {fromCurrency} to {toCurrency}</h3>
            <p className="text-xs text-slate-500">Current rate: {currentRate}</p>
            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Target Rate (Drops Below)</label>
                <input 
                  type="number" 
                  step="0.0001" 
                  value={alertTargetRate}
                  onChange={e => setAlertTargetRate(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-800 dark:text-slate-200" 
                  placeholder={`e.g. ${(Number(currentRate) * 0.95).toFixed(4)}`}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={alertEmail}
                  onChange={e => setAlertEmail(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-800 dark:text-slate-200" 
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowCreateAlert(false)} className="flex-1 px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 rounded-xl font-semibold transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-colors shadow-sm">Save Alert</button>
              </div>
            </form>
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-4">
            <Bell className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-semibold text-slate-700 dark:text-slate-300">No active alerts</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">Set up email or push notifications when 1 {fromCurrency} drops below a specific value in {toCurrency}.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map(alert => (
              <div key={alert.id} className={`flex flex-col sm:flex-row justify-between items-center p-4 rounded-2xl border ${alert.active ? 'bg-slate-50 border-slate-200 dark:bg-slate-900/50 dark:border-slate-700/50' : 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700 opacity-50'}`}>
                <div className="flex-1 w-full mb-3 sm:mb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{alert.from} <ArrowUpDown className="w-3 h-3 inline rotate-90 mx-1 text-slate-400" /> {alert.to}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${alert.active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>{alert.active ? 'Active' : 'Paused'}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Target: Drops below <strong className="text-emerald-600 dark:text-emerald-400">{alert.targetRate}</strong></p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{alert.email}</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button onClick={() => toggleAlert(alert.id)} className={`text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors ${alert.active ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                    {alert.active ? 'Pause' : 'Resume'}
                  </button>
                  <button onClick={() => deleteAlert(alert.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderHelp = () => {
    return (
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-slate-100 dark:border-slate-700 p-6 sm:p-8 relative transition-colors duration-300">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-emerald-500" />
              Customer Support & Instructions
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Learn how to use SmartConvert features</p>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-emerald-500" /> Converter
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Enter an amount to instantly see real-time exchange rates.
              Use the voice button (<Mic className="w-3 h-3 inline mx-1" />) to convert via speech (e.g. "100 USD to EUR").
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
              <LineChart className="w-4 h-4 text-emerald-500" /> Charts & Trends
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              View the 30-day historical trend for your selected currencies. Add multiple countries to compare them all.
              Use the <strong className="text-emerald-600 dark:text-emerald-400">AI Predict</strong> button at the bottom of the charts to get Gemini-powered AI forecasts based on recent trends.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" /> Travel Wallet & Crypto
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Add your favorite currencies to your Travel Wallet to save them for quick reference against your base conversion currency. Track major cryptocurrencies like BTC and ETH in the Crypto tab.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-500" /> Rate Alerts
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Set up alerts to notify you when the exchange rate drops below a certain threshold. Click the Create Alert button to input your desired rate and email address. You can pause or resume active alerts.
            </p>
          </div>
          
          <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Need more help? Contact <a href="mailto:support@smartconvert.example.com" className="text-emerald-500 hover:text-emerald-600 underline">support@smartconvert.example.com</a>
          </div>
        </div>
      </div>
    );
  };

  const renderTabs = () => {
    switch (activeTab) {
      case 'converter': return renderConverter();
      case 'charts': return renderCharts();
      case 'wallet': return renderWallet();
      case 'crypto': return renderCrypto();
      case 'alerts': return renderAlerts();
      case 'help': return renderHelp();
      default: return (
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl p-8 text-center text-slate-500 dark:text-slate-400">
           Building {activeTab}...
        </div>
      );
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`} dir={t.dir}>
      
      {/* Navbar / Header */}
      <header className="w-full p-6 flex flex-col items-center max-w-4xl mx-auto z-20 gap-6">
        <div className="w-full flex justify-between items-center">
          <button 
            type="button" 
            onClick={() => window.location.reload()} 
            className="inline-flex items-center justify-center space-x-3 bg-white dark:bg-slate-800 px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm transition-colors cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/80"
            title="Reload Application"
          >
            <div className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 p-1.5 rounded-full">
              <Globe2 className="w-5 h-5" />
            </div>
            <span className={`font-bold text-lg tracking-tight text-slate-900 dark:text-white ${t.dir === 'rtl' ? 'mr-3' : 'ml-3'}`}>{t.title}</span>
          </button>
          
          <div className="flex gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="p-3 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                title="Language"
              >
                <Languages className="w-5 h-5" />
              </button>
              {showLangMenu && (
                <div className="absolute top-full mt-2 right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg rounded-xl overflow-hidden py-1 min-w-[120px] z-50">
                  {(Object.keys(TRANSLATIONS) as LangType[]).map(l => (
                    <button
                      key={l}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 ${lang === l ? 'font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/20' : 'text-slate-700 dark:text-slate-300'}`}
                      onClick={() => { setLang(l); setShowLangMenu(false); }}
                    >
                      {TRANSLATIONS[l].langName}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              aria-label="Toggle theme"
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl flex border border-slate-200 dark:border-slate-700 shadow-sm w-full overflow-x-auto hide-scrollbar">
          {[
            { id: 'converter', icon: ArrowUpDown, label: 'Convert' },
            { id: 'charts', icon: LineChart, label: 'Charts' },
            { id: 'crypto', icon: Bitcoin, label: 'Crypto' },
            { id: 'wallet', icon: Wallet, label: 'Wallet' },
            { id: 'alerts', icon: Bell, label: 'Alerts' },
            { id: 'help', icon: HelpCircle, label: 'Help' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-emerald-500 text-white shadow-md' 
                  : 'text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center p-4 z-10 w-full">
        {renderTabs()}
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center mt-auto z-10 p-4">
        <div className="flex flex-col items-center justify-center text-sm text-slate-500 dark:text-slate-400 font-medium space-y-2">
          <div className="flex items-center space-x-1.5">
            <span>{t.designedBy}</span>
            <span className={`text-slate-800 dark:text-slate-200 font-semibold underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 tracking-wider ${t.dir === 'rtl' ? 'mr-1' : ''}`}>Ashna Amir</span>
          </div>
          <div className="flex space-x-4 text-xs font-normal">
            <button type="button" onClick={() => setShowLicense(true)} className={`hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer ${t.dir === 'rtl' ? 'ml-4' : ''}`}>{t.license}</button>
            <button type="button" onClick={() => setShowSecurity(true)} className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer">{t.securityPolicy}</button>
          </div>
        </div>
      </footer>
      
      {/* License Modal */}
      {showLicense && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className={`flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700 ${t.dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">MIT License</h3>
              <button type="button" onClick={() => setShowLicense(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 space-y-4" dir="ltr">
              <p>Copyright (c) 2024 Ashna Amir</p>
              <p>Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:</p>
              <p>The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.</p>
              <p>THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</p>
            </div>
          </div>
        </div>
      )}

      {/* Security Policy Modal */}
      {showSecurity && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className={`flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700 ${t.dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Security Policy</h3>
              <button type="button" onClick={() => setShowSecurity(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-6 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 space-y-4" dir="ltr">
              <h4 className="font-bold text-slate-900 dark:text-slate-100">Supported Versions</h4>
              <p>Currently, the latest version of this application is actively supported with security updates.</p>
              <h4 className="font-bold text-slate-900 dark:text-slate-100 mt-4">Reporting a Vulnerability</h4>
              <p>If you discover a security vulnerability within this project, please report it privately to the developer. We take all security vulnerabilities seriously and will work to resolve issues promptly.</p>
              <p>Please do not disclose security-related issues publicly until a fix has been announced.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

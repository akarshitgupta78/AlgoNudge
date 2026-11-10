import { useState, useEffect, type FormEvent } from 'react';
import ReactDOM from 'react-dom/client';
import { Key, Eye, EyeOff, Check, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import { getStoredValue, setStoredValue, STORAGE_KEYS } from '../lib/storage';
import '../index.css';

export const Popup = () => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState('gemini-3.5-flash');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const storedKey = await getStoredValue<string>(STORAGE_KEYS.GEMINI_API_KEY);
      if (storedKey) setApiKey(storedKey);
      const storedModel = await getStoredValue<string>(STORAGE_KEYS.PREFERRED_MODEL);
      if (storedModel) setModel(storedModel);
    }
    load();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await setStoredValue(STORAGE_KEYS.GEMINI_API_KEY, apiKey.trim());
    await setStoredValue(STORAGE_KEYS.PREFERRED_MODEL, model);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 w-[360px] bg-[#fdfbf7] text-stone-800 font-sans select-none border border-[#e7e1d5] rounded-xl shadow-lg">
      <div className="flex items-center gap-2.5 pb-3 border-b border-[#e7e1d5]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-stone-900 tracking-tight flex items-center gap-1.5">
            AlgoNudge
            <span className="text-[10px] bg-[#ebe4d7] text-stone-700 px-1.5 py-0.2 rounded font-semibold border border-[#ded5c5]">
              v1.0
            </span>
          </h1>
          <p className="text-[11px] text-stone-500">Competitive Programming AI Coach</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="pt-4 space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-stone-600 block">
            Gemini API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              required
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#dcd4c5] text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-stone-500 pr-9 font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
          <div className="flex items-center justify-between text-[10px] text-stone-500 pt-0.5">
            <span className="flex items-center gap-1 text-emerald-700">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              Stored locally on device
            </span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-amber-800 hover:text-amber-900 inline-flex items-center gap-0.5 underline font-medium"
            >
              Get free key <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-stone-600 block">
            Gemini Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-[#dcd4c5] text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-stone-500"
          >
            <option value="gemini-3.5-flash">Gemini 3.5 Flash (Default & Ultra Fast)</option>
            <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
            <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
            <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
            <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
          </select>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-900 text-white text-xs font-semibold shadow-sm transition active:scale-95"
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Saved Successfully!</span>
              </>
            ) : (
              <>
                <Key className="w-3.5 h-3.5" />
                <span>Save Key</span>
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-4 pt-3 border-t border-[#e7e1d5] text-[10px] text-stone-500 text-center leading-normal">
        Open any problem on <strong className="text-stone-700">Codeforces</strong> or{' '}
        <strong className="text-stone-700">LeetCode</strong> to see the injected{' '}
        <span className="text-amber-800 font-semibold">"Summarize & Hint"</span> button!
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('popup-root')!).render(<Popup />);

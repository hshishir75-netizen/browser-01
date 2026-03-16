import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Shield, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  Home, 
  Menu, 
  X, 
  History, 
  Bookmark, 
  Settings as SettingsIcon,
  Lock,
  EyeOff,
  Zap,
  MoreVertical,
  Plus,
  Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface Tab {
  id: string;
  url: string;
  title: string;
}

// --- Constants ---
const DEFAULT_URL = 'https://www.wikipedia.org';
const SUGGESTED_SITES = [
  { name: 'Wikipedia', url: 'https://www.wikipedia.org', icon: 'W' },
  { name: 'DuckDuckGo', url: 'https://duckduckgo.com', icon: 'D' },
  { name: 'Google', url: 'https://www.google.com/search?q=', icon: 'G' },
  { name: 'GitHub', url: 'https://github.com', icon: 'GH' },
];

export default function App() {
  const [url, setUrl] = useState(DEFAULT_URL);
  const [inputUrl, setInputUrl] = useState(DEFAULT_URL);
  const [history, setHistory] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [isPrivacyPanelOpen, setIsPrivacyPanelOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [blockedAds, setBlockedAds] = useState(0);
  const [blockedTrackers, setBlockedTrackers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isIncognito, setIsIncognito] = useState(false);
  const [tabs, setTabs] = useState<Tab[]>([{ id: '1', url: DEFAULT_URL, title: 'Home' }]);
  const [activeTabId, setActiveTabId] = useState('1');

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Simulate ad blocking
  useEffect(() => {
    const interval = setInterval(() => {
      if (isLoading) {
        setBlockedAds(prev => prev + Math.floor(Math.random() * 3));
        setBlockedTrackers(prev => prev + Math.floor(Math.random() * 2));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleNavigate = (newUrl: string) => {
    let formattedUrl = newUrl;
    if (!newUrl.startsWith('http')) {
      if (newUrl.includes('.') && !newUrl.includes(' ')) {
        formattedUrl = `https://${newUrl}`;
      } else {
        formattedUrl = `https://duckduckgo.com/?q=${encodeURIComponent(newUrl)}`;
      }
    }
    
    setUrl(formattedUrl);
    setInputUrl(formattedUrl);
    setIsLoading(true);
    if (!isIncognito) {
      setHistory(prev => [formattedUrl, ...prev.slice(0, 49)]);
    }
    
    // Update active tab
    setTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, url: formattedUrl } : t));
    
    // Simulate load time
    setTimeout(() => setIsLoading(false), 800);
  };

  const toggleBookmark = () => {
    if (bookmarks.includes(url)) {
      setBookmarks(prev => prev.filter(b => b !== url));
    } else {
      setBookmarks(prev => [...prev, url]);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center p-4 transition-colors duration-500",
      isIncognito ? "bg-zinc-950" : "bg-zinc-100"
    )}>
      {/* Phone Frame */}
      <div className={cn(
        "relative w-full max-w-[400px] h-[800px] rounded-[3rem] border-[8px] overflow-hidden shadow-2xl flex flex-col transition-all duration-500",
        isIncognito ? "bg-zinc-900 border-zinc-800 shadow-zinc-900/50" : "bg-white border-zinc-200 shadow-zinc-200/50"
      )}>
        
        {/* Status Bar */}
        <div className="h-10 flex items-center justify-between px-8 pt-2">
          <span className={cn("text-xs font-semibold", isIncognito ? "text-zinc-400" : "text-zinc-600")}>9:41</span>
          <div className="flex gap-1.5 items-center">
            <div className={cn("w-4 h-4 rounded-full border-2", isIncognito ? "border-zinc-700" : "border-zinc-200")} />
            <div className={cn("w-4 h-4 rounded-full border-2", isIncognito ? "border-zinc-700" : "border-zinc-200")} />
            <div className={cn("w-6 h-3 rounded-sm border-2", isIncognito ? "border-zinc-700" : "border-zinc-200")} />
          </div>
        </div>

        {/* Top Navigation Bar */}
        <div className={cn(
          "px-4 py-3 flex flex-col gap-3 border-b transition-colors",
          isIncognito ? "border-zinc-800 bg-zinc-900" : "border-zinc-100 bg-white"
        )}>
          <div className="flex items-center gap-2">
            <div className={cn(
              "flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl transition-all",
              isIncognito ? "bg-zinc-800 text-zinc-300" : "bg-zinc-100 text-zinc-700"
            )}>
              <button 
                onClick={() => setIsPrivacyPanelOpen(true)}
                className={cn(
                  "p-1 rounded-full transition-colors",
                  blockedAds > 0 ? "text-orange-500" : "text-zinc-400"
                )}
              >
                <Shield size={18} />
              </button>
              <input 
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleNavigate(inputUrl)}
                className="flex-1 bg-transparent outline-none text-sm font-medium truncate"
                placeholder="Search or enter URL"
              />
              {isLoading ? (
                <RotateCw size={16} className="animate-spin text-zinc-400" />
              ) : (
                <button onClick={() => handleNavigate(inputUrl)}>
                  <Search size={16} className="text-zinc-400" />
                </button>
              )}
            </div>
            <button 
              onClick={() => setIsMenuOpen(true)}
              className={cn("p-2 rounded-full", isIncognito ? "text-zinc-400 hover:bg-zinc-800" : "text-zinc-600 hover:bg-zinc-100")}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Browser Content */}
        <div className="flex-1 relative bg-zinc-50 overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-medium text-zinc-500">Securing connection...</p>
              </div>
            </div>
          )}
          
          <iframe 
            ref={iframeRef}
            src={url}
            className="w-full h-full border-none"
            title="Aura Browser Content"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />

          {/* Home Screen (if no URL or error) */}
          {!url && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 gap-8 bg-white">
              <div className="flex flex-col items-center gap-2">
                <div className="w-20 h-20 bg-orange-500 rounded-[2rem] flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Zap size={40} className="text-white" />
                </div>
                <h1 className="text-2xl font-bold text-zinc-900">Aura</h1>
                <p className="text-zinc-500 text-center text-sm">Fast. Private. Minimal.</p>
              </div>

              <div className="grid grid-cols-4 gap-4 w-full">
                {SUGGESTED_SITES.map((site) => (
                  <button 
                    key={site.name}
                    onClick={() => handleNavigate(site.url)}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center text-lg font-bold text-zinc-600 hover:bg-zinc-200 transition-colors">
                      {site.icon}
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500">{site.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className={cn(
          "h-20 border-t flex items-center justify-around px-4 transition-colors",
          isIncognito ? "border-zinc-800 bg-zinc-900" : "border-zinc-100 bg-white"
        )}>
          <button className={cn("p-2 rounded-full", isIncognito ? "text-zinc-500" : "text-zinc-400")}>
            <ChevronLeft size={24} />
          </button>
          <button className={cn("p-2 rounded-full", isIncognito ? "text-zinc-500" : "text-zinc-400")}>
            <ChevronRight size={24} />
          </button>
          <button 
            onClick={() => setUrl('')}
            className={cn("p-3 rounded-full bg-orange-500 text-white shadow-lg shadow-orange-500/20")}
          >
            <Home size={24} />
          </button>
          <button className={cn("p-2 rounded-full", isIncognito ? "text-zinc-500" : "text-zinc-400")}>
            <Layers size={24} />
          </button>
          <button 
            onClick={toggleBookmark}
            className={cn("p-2 rounded-full", bookmarks.includes(url) ? "text-orange-500" : (isIncognito ? "text-zinc-500" : "text-zinc-400"))}
          >
            <Bookmark size={24} fill={bookmarks.includes(url) ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Home Indicator */}
        <div className="h-6 flex justify-center items-start">
          <div className={cn("w-32 h-1.5 rounded-full", isIncognito ? "bg-zinc-800" : "bg-zinc-200")} />
        </div>

        {/* Privacy Panel Overlay */}
        <AnimatePresence>
          {isPrivacyPanelOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end"
              onClick={() => setIsPrivacyPanelOpen(false)}
            >
              <motion.div 
                className={cn(
                  "w-full rounded-t-[2.5rem] p-8 flex flex-col gap-6",
                  isIncognito ? "bg-zinc-900 text-white" : "bg-white text-zinc-900"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-500 rounded-xl">
                      <ShieldCheck size={24} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Aura Shield</h2>
                      <p className="text-xs text-zinc-500">Active protection on this site</p>
                    </div>
                  </div>
                  <button onClick={() => setIsPrivacyPanelOpen(false)} className="p-2 bg-zinc-100 rounded-full text-zinc-500">
                    <X size={20} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className={cn("p-4 rounded-3xl flex flex-col gap-1", isIncognito ? "bg-zinc-800" : "bg-zinc-50")}>
                    <span className="text-3xl font-bold text-orange-500">{blockedAds}</span>
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Ads Blocked</span>
                  </div>
                  <div className={cn("p-4 rounded-3xl flex flex-col gap-1", isIncognito ? "bg-zinc-800" : "bg-zinc-50")}>
                    <span className="text-3xl font-bold text-blue-500">{blockedTrackers}</span>
                    <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Trackers Blocked</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className={cn("flex items-center justify-between p-4 rounded-2xl", isIncognito ? "bg-zinc-800" : "bg-zinc-50")}>
                    <div className="flex items-center gap-3">
                      <Lock size={20} className="text-green-500" />
                      <span className="font-medium">Secure Connection</span>
                    </div>
                    <div className="w-10 h-5 bg-green-500 rounded-full flex items-center px-1">
                      <div className="w-3 h-3 bg-white rounded-full" />
                    </div>
                  </div>
                  <div className={cn("flex items-center justify-between p-4 rounded-2xl", isIncognito ? "bg-zinc-800" : "bg-zinc-50")}>
                    <div className="flex items-center gap-3">
                      <Zap size={20} className="text-orange-500" />
                      <span className="font-medium">HTTPS Upgrade</span>
                    </div>
                    <div className="w-10 h-5 bg-orange-500 rounded-full flex items-center px-1">
                      <div className="w-3 h-3 bg-white rounded-full" />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Menu Overlay */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex justify-end"
              onClick={() => setIsMenuOpen(false)}
            >
              <motion.div 
                className={cn(
                  "w-4/5 h-full p-8 flex flex-col gap-8",
                  isIncognito ? "bg-zinc-900 text-white" : "bg-white text-zinc-900"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold">Menu</h2>
                  <button onClick={() => setIsMenuOpen(false)} className="p-2 bg-zinc-100 rounded-full text-zinc-500">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => {
                      setIsIncognito(!isIncognito);
                      setIsMenuOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl transition-colors",
                      isIncognito ? "bg-orange-500 text-white" : "bg-zinc-100 text-zinc-700"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <EyeOff size={20} />
                      <span className="font-semibold">Incognito Mode</span>
                    </div>
                    <div className={cn(
                      "w-10 h-5 rounded-full flex items-center px-1 transition-colors",
                      isIncognito ? "bg-white/30" : "bg-zinc-300"
                    )}>
                      <motion.div 
                        animate={{ x: isIncognito ? 20 : 0 }}
                        className="w-3 h-3 bg-white rounded-full" 
                      />
                    </div>
                  </button>

                  <MenuItem icon={<History size={20} />} label="History" count={history.length} isIncognito={isIncognito} />
                  <MenuItem icon={<Bookmark size={20} />} label="Bookmarks" count={bookmarks.length} isIncognito={isIncognito} />
                  <MenuItem icon={<Plus size={20} />} label="New Tab" isIncognito={isIncognito} />
                  <MenuItem icon={<SettingsIcon size={20} />} label="Settings" isIncognito={isIncognito} />
                </div>

                <div className="mt-auto pt-8 border-t border-zinc-100">
                  <div className="flex items-center gap-3 text-zinc-400">
                    <Zap size={16} />
                    <span className="text-xs font-medium uppercase tracking-widest">Aura Browser v1.0</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

function MenuItem({ icon, label, count, isIncognito }: { icon: React.ReactNode, label: string, count?: number, isIncognito: boolean }) {
  return (
    <button className={cn(
      "flex items-center justify-between p-4 rounded-2xl transition-colors",
      isIncognito ? "hover:bg-zinc-800 text-zinc-300" : "hover:bg-zinc-50 text-zinc-700"
    )}>
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      {count !== undefined && (
        <span className="text-xs font-bold bg-zinc-100 px-2 py-1 rounded-lg text-zinc-500">
          {count}
        </span>
      )}
    </button>
  );
}

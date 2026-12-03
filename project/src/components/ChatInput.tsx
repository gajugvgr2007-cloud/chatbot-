import { useState } from 'react';
import { Download, Eraser, Languages, Menu, Mic, Moon, Send, Settings, Sun } from 'lucide-react';
import { LANGUAGES, STARTER_PROMPTS, type LanguageCode } from '@/config';

export default function ChatInput({
  input,
  setInput,
  onSend,
  loading,
  language,
  onLanguageChange,
  listening,
  onMicClick,
  speechSupported,
  onClear,
  onDownload,
  onOpenSettings,
  onToggleSidebar,
  theme,
  onToggleTheme,
  showWelcome,
  onStarterClick,
}: {
  input: string;
  setInput: (v: string) => void;
  onSend: () => void;
  loading: boolean;
  language: LanguageCode;
  onLanguageChange: (l: LanguageCode) => void;
  listening: boolean;
  onMicClick: () => void;
  speechSupported: boolean;
  onClear: () => void;
  onDownload: () => void;
  onOpenSettings: () => void;
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  showWelcome: boolean;
  onStarterClick: (p: string) => void;
}) {
  const [listeningPulse, setListeningPulse] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <>
      {showWelcome && (
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg">
            <Languages size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            AITM Study Assistant
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Angadi Institute of Technology and Management, Belagavi
          </p>
          <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            {STARTER_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => onStarterClick(p)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-slate-200 bg-white/80 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto max-w-3xl px-4 py-3">
          <div className="mb-2 flex items-center gap-2">
            <button
              onClick={onToggleSidebar}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="appearance-none rounded-lg border border-slate-300 bg-white py-1.5 pl-3 pr-8 text-xs text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                aria-label="Reply language"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={onMicClick}
              disabled={!speechSupported || loading}
              className={`rounded-lg p-2 transition-colors ${
                listening
                  ? 'animate-pulse bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40'
              }`}
              aria-label={listening ? 'Stop listening' : 'Voice input'}
              title={speechSupported ? 'Voice input' : 'Voice input not supported in this browser'}
            >
              <Mic size={18} />
            </button>
            {listening && (
              <span className="text-xs font-medium text-red-500">Listening...</span>
            )}
            <div className="flex-1" />
            <button
              onClick={onClear}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Clear conversation"
              title="Clear conversation"
            >
              <Eraser size={18} />
            </button>
            <button
              onClick={onDownload}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Download transcript"
              title="Download conversation (.txt)"
            >
              <Download size={18} />
            </button>
            <button
              onClick={onToggleTheme}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
              title="Toggle dark/light mode"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={onOpenSettings}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="API settings"
              title="API Settings"
            >
              <Settings size={18} />
            </button>
          </div>

          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about subjects, exams, projects..."
              rows={1}
              className="max-h-40 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              style={{ height: 'auto', minHeight: '48px' }}
            />
            <button
              onClick={onSend}
              disabled={loading || (!input.trim() && !listening)}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </div>
          <p className="mt-1.5 hidden text-center text-[11px] text-slate-400 sm:block">
            Enter to send, Shift+Enter for a new line
          </p>
        </div>
      </div>
    </>
  );
}

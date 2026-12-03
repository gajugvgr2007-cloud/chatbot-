import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import MessageList from '@/components/MessageList';
import ChatInput from '@/components/ChatInput';
import SettingsModal from '@/components/SettingsModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import {
  ApiError,
  DEFAULT_SETTINGS,
  sendChatCompletion,
  type ApiSettings,
  type ChatMessage,
} from '@/api';
import { COLLEGE_NAME, LANGUAGES, STORAGE_KEYS, type LanguageCode } from '@/config';
import {
  buildTranscript,
  chatTitle,
  loadChats,
  makeId,
  saveChats,
  type Chat,
  type StoredMessage,
} from '@/chatStore';

export default function App() {
  const [chats, setChats] = useState<Chat[]>(() => loadChats());
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [settings, setSettings] = useState<ApiSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.language);
    return saved === 'hi' || saved === 'kn' ? saved : 'en';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [listening, setListening] = useState(false);
  const [speechSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'webkitSpeechRecognition' in window
  );
  const recognitionRef = useRef<any>(null);
  const sendRef = useRef<() => void>(() => {});

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;
  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.language, language);
  }, [language]);

  useEffect(() => {
    saveChats(chats);
  }, [chats]);

  const updateActiveChat = useCallback(
    (updater: (chat: Chat) => Chat) => {
      setChats((prev) => {
        const idx = prev.findIndex((c) => c.id === activeChatId);
        if (idx === -1) return prev;
        const next = [...prev];
        next[idx] = updater(prev[idx]);
        return next;
      });
    },
    [activeChatId]
  );

  const ensureChat = useCallback((): string => {
    if (activeChatId) return activeChatId;
    const id = makeId();
    const chat: Chat = { id, title: 'New chat', messages: [], createdAt: Date.now(), updatedAt: Date.now() };
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(id);
    return id;
  }, [activeChatId]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    if (!settings.apiKey.trim()) {
      setSettingsOpen(true);
      return;
    }

    setError(null);
    setInput('');
    const chatId = ensureChat();
    const userMsg: StoredMessage = { id: makeId(), role: 'user', content: text, time: Date.now() };
    const history = [...messages, userMsg];

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, messages: history, title: c.title === 'New chat' ? chatTitle(history) : c.title, updatedAt: Date.now() }
          : c
      )
    );

    setLoading(true);
    try {
      const context: ChatMessage[] = history.map(({ role, content }) => ({ role, content }));
      const reply = await sendChatCompletion(settings, context, language);
      const assistantMsg: StoredMessage = { id: makeId(), role: 'assistant', content: reply, time: Date.now() };
      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId ? { ...c, messages: [...c.messages, assistantMsg], updatedAt: Date.now() } : c
        )
      );
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [input, loading, settings, messages, language, ensureChat]);

  sendRef.current = handleSend;

  const handleMicClick = () => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SpeechRecognition) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const speechLang = LANGUAGES.find((l) => l.code === language)?.speech ?? 'en-IN';
    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setInput('');
    setError(null);
    setSidebarOpen(false);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setError(null);
    setSidebarOpen(false);
  };

  const handleDeleteChat = (id: string) => {
    setConfirmDeleteId(id);
    setSidebarOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteId) return;
    setChats((prev) => prev.filter((c) => c.id !== confirmDeleteId));
    if (activeChatId === confirmDeleteId) setActiveChatId(null);
    setConfirmDeleteId(null);
  };

  const handleConfirmClear = () => {
    if (activeChatId) {
      setChats((prev) => prev.filter((c) => c.id !== activeChatId));
      setActiveChatId(null);
    }
    setConfirmClear(false);
  };

  const handleDownload = () => {
    if (!activeChat || messages.length === 0) return;
    const blob = new Blob([buildTranscript(activeChat)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aitm-chat-${new Date(activeChat.updatedAt).toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelect={handleSelectChat}
        onDelete={handleDeleteChat}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <h1 className="flex-1 truncate text-sm font-bold">AITM Study Assistant</h1>
        </header>

        {error && (
          <div className="mx-4 mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          <MessageList messages={messages} loading={loading} collegeName={COLLEGE_NAME} />
        </div>

        <ChatInput
          input={input}
          setInput={setInput}
          onSend={handleSend}
          loading={loading}
          language={language}
          onLanguageChange={setLanguage}
          listening={listening}
          onMicClick={handleMicClick}
          speechSupported={speechSupported}
          onClear={() => (messages.length > 0 ? setConfirmClear(true) : undefined)}
          onDownload={handleDownload}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleSidebar={() => setSidebarOpen(true)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          showWelcome={messages.length === 0 && !loading}
          onStarterClick={(p) => {
            setInput(p);
            setTimeout(() => sendRef.current(), 0);
          }}
        />
      </main>

      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onSave={(s) => {
            setSettings(s);
            setSettingsOpen(false);
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {confirmClear && (
        <ConfirmDialog
          title="Clear conversation"
          message="This will delete the current conversation and all its messages. This cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleConfirmClear}
          onCancel={() => setConfirmClear(false)}
        />
      )}

      {confirmDeleteId && (
        <ConfirmDialog
          title="Delete chat"
          message="This conversation will be permanently deleted from this browser."
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDeleteId(null)}
        />
      )}
    </div>
  );
}

import { GraduationCap, MessageSquarePlus, Trash2, X } from 'lucide-react';
import { APP_NAME } from '@/config';
import type { Chat } from '@/chatStore';

export default function Sidebar({
  chats,
  activeChatId,
  open,
  onClose,
  onNewChat,
  onSelect,
  onDelete,
}: {
  chats: Chat[];
  activeChatId: string | null;
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform dark:border-slate-700 dark:bg-slate-900 md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
              <GraduationCap size={20} />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100">{APP_NAME}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">AITM, Belagavi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={onNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <MessageSquarePlus size={16} />
            New chat
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {chats.length === 0 && (
            <p className="px-2 py-4 text-xs text-slate-400">No conversations yet.</p>
          )}
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`group flex items-center gap-1 rounded-lg px-2 py-2 text-sm transition-colors ${
                chat.id === activeChatId
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <button
                onClick={() => onSelect(chat.id)}
                className="flex-1 truncate text-left"
                title={chat.title}
              >
                {chat.title}
              </button>
              <button
                onClick={() => onDelete(chat.id)}
                className="rounded p-1 text-slate-400 opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
                aria-label="Delete chat"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

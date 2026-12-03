import type { ChatMessage } from '@/api';

export interface StoredMessage extends ChatMessage {
  id: string;
  time: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: StoredMessage[];
  createdAt: number;
  updatedAt: number;
}

export function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadChats(): Chat[] {
  try {
    const raw = localStorage.getItem('aitm-chats');
    const parsed = raw ? (JSON.parse(raw) as Chat[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChats(chats: Chat[]): void {
  try {
    localStorage.setItem('aitm-chats', JSON.stringify(chats));
  } catch {
    // storage full or unavailable; ignore
  }
}

export function chatTitle(messages: StoredMessage[]): string {
  const first = messages.find((m) => m.role === 'user');
  if (!first) return 'New chat';
  const text = first.content.trim().replace(/\s+/g, ' ');
  return text.length > 40 ? `${text.slice(0, 40)}...` : text;
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function buildTranscript(chat: Chat): string {
  const lines: string[] = [
    'AITM Study Assistant - Angadi Institute of Technology and Management, Belagavi',
    `Conversation export - ${formatTime(chat.updatedAt)}`,
    `Title: ${chat.title}`,
    ''.padEnd(60, '-'),
    '',
  ];
  for (const m of chat.messages) {
    lines.push(`${m.role === 'user' ? 'You' : 'Assistant'} (${formatTime(m.time)}):`);
    lines.push(m.content);
    lines.push('');
  }
  return lines.join('\n');
}

'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { ArrowUp, Menu, MessageSquare, Plus, Square } from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Conversation = { id: string; title: string; messages: UIMessage[] };
const historyKey = 'wadaag-chat:history';
const transport = new DefaultChatTransport({ api: '/api/chat' });

function messageText(message?: UIMessage) {
  return message?.parts.flatMap(part => part.type === 'text' ? [part.text] : []).join('') ?? '';
}

export default function Home() {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
      if (Array.isArray(saved)) {
        setHistory(saved.filter(item => typeof item?.id === 'string' &&
          typeof item.title === 'string' && Array.isArray(item.messages)));
      }
    } catch {
      setStorageError(true);
    }
    setActiveId(crypto.randomUUID());
  }, []);

  const save = useCallback((id: string, messages: UIMessage[]) => {
    if (!messages.length) return;

    const title = messageText(messages.find(message => message.role === 'user'))
      .trim().replace(/\s+/g, ' ');
    setHistory(previous => {
      if (previous[0]?.id === id && previous[0].messages === messages) return previous;
      return [{ id, title: title.length > 46 ? title.slice(0, 45) + '…' : title || 'Chat', messages },
        ...previous.filter(item => item.id !== id)];
    });
  }, []);

  useEffect(() => {
    if (!activeId || !history.length) return;
    try {
      localStorage.setItem(historyKey, JSON.stringify(history));
    } catch {
      setStorageError(true);
    }
  }, [history, activeId]);

  if (!activeId) return <main className="boot" role="status">Opening Wadaag Chat…</main>;

  return <ChatRoom key={activeId} id={activeId}
    initialMessages={history.find(item => item.id === activeId)?.messages ?? []}
    history={history} storageError={storageError} onSave={save}
    onSelect={setActiveId} />;
}

function ChatRoom({ id, initialMessages, history, storageError, onSave, onSelect }: {
  id: string;
  initialMessages: UIMessage[];
  history: Conversation[];
  storageError: boolean;
  onSave: (id: string, messages: UIMessage[]) => void;
  onSelect: (id: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, clearError, regenerate, stop } = useChat({
    id, messages: initialMessages, transport,
  });
  const busy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (!changed) return;
    const timeout = setTimeout(() => onSave(id, messages), busy ? 200 : 0);
    return () => clearTimeout(timeout);
  }, [messages, id, onSave, busy, changed]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [messages, status]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    clearError();
    setChanged(true);
    setDraft('');
    void sendMessage({ text });
  }

  function select(nextId: string) {
    if (busy) return;
    if (changed) onSave(id, messages);
    setMenuOpen(false);
    onSelect(nextId);
  }

  return (
    <div className="workspace">
      <aside className={menuOpen ? 'sidebar sidebar-open' : 'sidebar'} id="chat-sidebar">
        <div className="brand"><span><MessageSquare size={18} aria-hidden="true" /></span> Wadaag</div>
        <button className="new-chat" disabled={busy} onClick={() => select(crypto.randomUUID())}>
          <Plus size={18} aria-hidden="true" /> New chat
        </button>
        <nav aria-label="Chat history" className="history">
          <h2>Chat history</h2>
          {history.length ? <ul>{history.map(item => (
            <li key={item.id}>
              <button type="button" title={item.title} className={id === item.id ? 'history-active' : ''}
                aria-current={id === item.id ? 'true' : undefined}
                disabled={busy} onClick={() => select(item.id)}>
                <MessageSquare size={15} aria-hidden="true" /><span>{item.title}</span>
              </button>
            </li>
          ))}</ul> : <p className="history-empty">Your chats will appear here.</p>}
        </nav>
        <p className="local-note">History is saved in this browser.</p>
      </aside>

      <main className="chat">
        <header className="top">
          <button type="button" className="toggle" aria-label="Chat history" aria-expanded={menuOpen}
            aria-controls="chat-sidebar" onClick={() => setMenuOpen(open => !open)}><Menu size={20} /></button>
          <h1>{history.find(item => item.id === id)?.title ?? 'New chat'}</h1>
        </header>

        <div className="thread">
          <div className="thread-inner">
            {!messages.length && <div className="welcome">
              <span className="welcome-mark"><MessageSquare size={26} aria-hidden="true" /></span>
              <h2>Maxaan kaa caawiyaa?</h2>
              <p>Ask in Somali or English.</p>
            </div>}
            {messages.map(message => {
              const text = messageText(message);
              if (!text) return null;
              return <article key={message.id} className={message.role === 'user' ? 'message user' : 'message assistant'}>
                <div className="speaker">{message.role === 'user' ? 'You' : 'Wadaag'}</div>
                {message.role === 'user' ? <div className="plain">{text}</div>
                  : <Markdown remarkPlugins={[remarkGfm]} components={{
                    img: () => null,
                  }}>{text}</Markdown>}
              </article>;
            })}
            {status === 'submitted' && <p className="thinking" role="status">Waiting for a reply…</p>}
            {error && <div className="error" role="alert">
              <p>{error.message || 'Something went wrong.'}</p>
              <button onClick={() => { clearError(); setChanged(true); void regenerate(); }}>Retry</button>
            </div>}
            <div ref={bottom} />
          </div>
        </div>

        <div className="composer-wrap">
          {storageError && <p className="storage-error" role="status">Browser storage is unavailable or full. Recent chats may not survive a refresh.</p>}
          <form className="composer" onSubmit={submit}>
            <textarea aria-label="Message" placeholder="Write a message…" value={draft} maxLength={8000}
              rows={1} onChange={event => setDraft(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }} />
            {busy ? <button type="button" aria-label="Stop reply" onClick={() => void stop()}><Square size={16} /></button>
              : <button type="submit" aria-label="Send message" disabled={!draft.trim()}><ArrowUp size={20} /></button>}
          </form>
        </div>
      </main>
    </div>
  );
}

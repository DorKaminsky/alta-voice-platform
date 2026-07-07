import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { ChatMessage, VoiceAgentConfig } from '../../types';

interface Props {
  onConfigGenerated: (config: VoiceAgentConfig) => void;
}

const WELCOME: ChatMessage = {
  role: 'assistant',
  content: `Hi! I'm your Alta agent builder. Describe the voice AI agent you want to create.

For example: *"Build me an SDR agent for B2B SaaS that qualifies VP-level buyers with a $50k+ budget and books 30-minute demos."*

What kind of agent are you building?`,
};

export function ChatInterface({ onConfigGenerated }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [generatedConfig, setGeneratedConfig] = useState<VoiceAgentConfig | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: (msgs: ChatMessage[]) =>
      api.post<{ reply: string; config: VoiceAgentConfig | null }>('/agent/chat', { messages: msgs })
        .then(r => r.data),
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      if (data.config) {
        setGeneratedConfig(data.config);
        onConfigGenerated(data.config);
      }
    },
    onError: (err: Error) => {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    },
  });

  const send = () => {
    const text = input.trim();
    if (!text || chatMutation.isPending) return;
    const userMsg: ChatMessage = { role: 'user', content: text };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput('');
    // Only send non-welcome messages to the API
    chatMutation.mutate(next.filter(m => m !== WELCOME));
  };

  return (
    <div className="chat-wrap" style={{ height: '100%' }}>
      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg msg-${m.role}`}>
            <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }} />
          </div>
        ))}
        {chatMutation.isPending && (
          <div className="msg msg-assistant">
            <div className="msg-bubble" style={{ color: 'var(--text-dim)' }}>
              <span className="spinner" /> Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {generatedConfig && (
        <div style={{ padding: '8px 16px', background: '#0d2b1a', borderTop: '1px solid #064e3b', fontSize: 12, color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 8 }}>
          ✓ Agent <strong>{generatedConfig.name}</strong> generated — see preview on the right. You can keep refining it.
        </div>
      )}

      <div className="chat-input-row">
        <input
          className="input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Describe your agent or ask a question..."
          disabled={chatMutation.isPending}
        />
        <button className="btn btn-primary" onClick={send} disabled={chatMutation.isPending || !input.trim()}>
          {chatMutation.isPending ? <span className="spinner" /> : 'Send'}
        </button>
      </div>
    </div>
  );
}

// Minimal inline markdown renderer — bold + italic only, no heavy deps
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

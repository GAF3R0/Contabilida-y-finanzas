import React, { useState, useRef, useEffect } from 'react';

/**
 * ChatbotNIF - Widget flotante de chatbot para consultas sobre NIF
 * Implementación similar a Dialogflow (base de conocimiento + motor de intenciones)
 * Alumno: Erick Gamaliel Fuentes Rodriguez - UNACH
 */

const API_URL = "http://localhost:5000/api";

// Convierte markdown simplificado a JSX (negritas, listas, tablas)
function MarkdownText({ text }) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Tabla markdown
    if (line.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const headers = tableLines[0].split('|').filter(Boolean).map(h => h.trim());
      const rows = tableLines.slice(2).map(r => r.split('|').filter(Boolean).map(c => c.trim()));
      elements.push(
        <table key={`tbl-${elements.length}`} style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.78rem', marginTop: 6 }}>
          <thead>
            <tr>{headers.map((h, j) => <th key={j} style={{ background: '#1e3a5f', color: '#fff', padding: '4px 8px', border: '1px solid #334' }}>{renderInline(h)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ background: ri % 2 === 0 ? '#1a2a3a' : '#1f3347' }}>
                {row.map((cell, ci) => <td key={ci} style={{ padding: '3px 8px', border: '1px solid #334', color: '#c9d6e3' }}>{renderInline(cell)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      );
      continue;
    }

    // Blockquote (>)
    if (line.startsWith('> ')) {
      elements.push(<blockquote key={`bq-${i}`} style={{ borderLeft: '3px solid #38bdf8', margin: '6px 0', paddingLeft: 10, color: '#93c5fd', fontStyle: 'italic', fontSize: '0.85rem' }}>{renderInline(line.slice(2))}</blockquote>);
      i++; continue;
    }

    // Listas (• o -)
    if (line.match(/^[•\-\*]\s/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^[•\-\*]\s/)) {
        items.push(lines[i].replace(/^[•\-\*]\s/, ''));
        i++;
      }
      elements.push(
        <ul key={`ul-${elements.length}`} style={{ margin: '4px 0 4px 16px', padding: 0 }}>
          {items.map((item, j) => <li key={j} style={{ marginBottom: 2 }}>{renderInline(item)}</li>)}
        </ul>
      );
      continue;
    }

    // Listas numeradas
    if (line.match(/^\d+\.\s/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\d+\.\s/)) {
        items.push(lines[i].replace(/^\d+\.\s/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${elements.length}`} style={{ margin: '4px 0 4px 16px', padding: 0 }}>
          {items.map((item, j) => <li key={j} style={{ marginBottom: 2 }}>{renderInline(item)}</li>)}
        </ol>
      );
      continue;
    }

    // Línea vacía
    if (line.trim() === '') { elements.push(<br key={`br-${i}`} />); i++; continue; }

    // Párrafo normal
    elements.push(<p key={`p-${i}`} style={{ margin: '2px 0', lineHeight: 1.5 }}>{renderInline(line)}</p>);
    i++;
  }

  return <div style={{ fontSize: '0.82rem' }}>{elements}</div>;
}

function renderInline(text) {
  // **bold**, *italic*, `code`
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i} style={{ background: '#0f2033', padding: '1px 4px', borderRadius: 3, fontSize: '0.8em' }}>{part.slice(1, -1)}</code>;
    return part;
  });
}

// Sugerencias rápidas
const QUICK_REPLIES = [
  "¿Qué son las NIF?",
  "Postulados básicos",
  "Series de las NIF",
  "Estados financieros",
  "Depreciación",
  "NIF vs NIIF",
];

export default function ChatbotNIF() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `¡Hola! Soy el **Asistente NIF**.\n\nEstoy aquí para responder tus dudas sobre las **Normas de Información Financiera** mexicanas.\n\nEscribe tu pregunta o elige una opción rápida `,
      id: 0
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pulsing, setPulsing] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Quitar pulso tras 4 segundos
  useEffect(() => {
    const t = setTimeout(() => setPulsing(false), 4000);
    return () => clearTimeout(t);
  }, []);

  // Focus input al abrir
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;

    const userMsg = { role: 'user', text: msg, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.reply, id: Date.now() + 1 }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: 'Aviso: Error de conexión con el servidor. Asegúrate de que el backend esté corriendo en el puerto 5000.',
        id: Date.now() + 1
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <>
      {/* ── Botón flotante ── */}
      <button
        id="chatbot-toggle-btn"
        onClick={() => { setOpen(o => !o); setPulsing(false); }}
        title="Chatbot NIF"
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 9998,
          width: 60, height: 60, borderRadius: '50%',
          background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          border: 'none', cursor: 'pointer', boxShadow: '0 4px 20px rgba(59,130,246,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform 0.2s, box-shadow 0.2s',
          animation: pulsing ? 'chatPulse 1.5s infinite' : 'none'
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
      >
        <span style={{ fontSize: 26 }}>{open ? 'X' : 'Chat'}</span>
      </button>

      {/* ── Ventana del chat ── */}
      {open && (
        <div
          id="chatbot-window"
          style={{
            position: 'fixed', bottom: 100, right: 28, zIndex: 9997,
            width: 370, height: 560, maxHeight: '80vh',
            borderRadius: 16, overflow: 'hidden',
            background: 'linear-gradient(180deg, #0d1f35 0%, #0a1628 100%)',
            boxShadow: '0 12px 50px rgba(0,0,0,0.6), 0 0 0 1px rgba(59,130,246,0.3)',
            display: 'flex', flexDirection: 'column',
            animation: 'chatSlideUp 0.25s ease-out',
            fontFamily: "'Segoe UI', system-ui, sans-serif"
          }}
        >
          {/* Header */}
          <div style={{
            background: 'linear-gradient(90deg, #1e3a8a, #2563eb)',
            padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10,
            borderBottom: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
            }}>NIF</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Asistente NIF</div>
              <div style={{ color: '#93c5fd', fontSize: '0.72rem' }}>AGAPE, S.A. de C.V. • Motor de intenciones</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 6px #22c55e' }} />
              <span style={{ color: '#86efac', fontSize: '0.7rem' }}>En línea</span>
            </div>
          </div>

          {/* Messages */}
          <div id="chatbot-messages" style={{
            flex: 1, overflowY: 'auto', padding: '14px 12px', display: 'flex', flexDirection: 'column', gap: 10
          }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{
                display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                alignItems: 'flex-end', gap: 8,
                animation: 'msgFadeIn 0.2s ease-out'
              }}>
                {msg.role === 'bot' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>NIF</div>
                )}
                <div style={{
                  maxWidth: '82%', padding: '10px 13px',
                  borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '4px 14px 14px 14px',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                    : 'rgba(255,255,255,0.07)',
                  color: '#e2e8f0',
                  border: msg.role === 'bot' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  wordBreak: 'break-word'
                }}>
                  {msg.role === 'bot' ? <MarkdownText text={msg.text} /> : <span style={{ fontSize: '0.84rem' }}>{msg.text}</span>}
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1e3a8a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>NIF</div>
                <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.07)', borderRadius: '4px 14px 14px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0, 1, 2].map(n => (
                      <div key={n} style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', animation: `dotBounce 1.2s ${n * 0.2}s infinite` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick replies */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 12px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {QUICK_REPLIES.map((qr, i) => (
                <button
                  key={i}
                  id={`quick-reply-${i}`}
                  onClick={() => sendMessage(qr)}
                  style={{
                    padding: '5px 10px', fontSize: '0.72rem', cursor: 'pointer',
                    background: 'rgba(59,130,246,0.15)', color: '#93c5fd',
                    border: '1px solid rgba(59,130,246,0.4)', borderRadius: 20,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.target.style.background = 'rgba(59,130,246,0.35)'; e.target.style.color = '#fff'; }}
                  onMouseLeave={e => { e.target.style.background = 'rgba(59,130,246,0.15)'; e.target.style.color = '#93c5fd'; }}
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: 8 }}>
            <input
              ref={inputRef}
              id="chatbot-input"
              type="text"
              placeholder="Escribe tu pregunta sobre NIF..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 24,
                background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)',
                color: '#e2e8f0', fontSize: '0.83rem', outline: 'none'
              }}
            />
            <button
              id="chatbot-send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                width: 40, height: 40, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: input.trim() ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(255,255,255,0.1)',
                color: '#fff', fontSize: 16, transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}
            >
              >
            </button>
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', padding: '4px 0 8px', color: 'rgba(255,255,255,0.25)', fontSize: '0.65rem' }}>
            Motor de intenciones • CINIF NIF México • AGAPE S.A. de C.V.
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes msgFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        @keyframes chatPulse {
          0%   { box-shadow: 0 4px 20px rgba(59,130,246,0.5), 0 0 0 0 rgba(59,130,246,0.5); }
          70%  { box-shadow: 0 4px 20px rgba(59,130,246,0.5), 0 0 0 14px rgba(59,130,246,0); }
          100% { box-shadow: 0 4px 20px rgba(59,130,246,0.5), 0 0 0 0 rgba(59,130,246,0); }
        }
        #chatbot-messages::-webkit-scrollbar { width: 4px; }
        #chatbot-messages::-webkit-scrollbar-track { background: transparent; }
        #chatbot-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 2px; }
        #chatbot-input:focus { border-color: rgba(59,130,246,0.6) !important; box-shadow: 0 0 0 2px rgba(59,130,246,0.15); }
      `}</style>
    </>
  );
}

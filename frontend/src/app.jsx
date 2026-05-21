import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';
const emptyProduct = { link: '', price: '', comparePrice: '' };

// =============================
// 🔥 AUTO COMPARE PRICE LOGIC
// =============================
function calcComparePrice(price) {
  if (!price || isNaN(price)) return '';
  const raw = Number(price) * 1.2;         // +20%
  const hundreds = Math.floor(raw / 100);  // e.g. 1467 → 14
  const remainder = raw % 100;             // e.g. 1467 → 67

  let roundedEnd;
  if (remainder <= 20)       roundedEnd = 20;
  else if (remainder <= 50)  roundedEnd = 50;
  else if (remainder <= 80)  roundedEnd = 80;
  else                       roundedEnd = 0;

  // If remainder > 80, we round up to next hundred
  const finalHundreds = remainder > 80 ? hundreds + 1 : hundreds;

  return (finalHundreds * 100 + roundedEnd).toString();
}

export default function App() {
  const [products, setProducts] = useState([{ ...emptyProduct }]);
  const [logs, setLogs] = useState([]);
  const [running, setRunning] = useState(false);
  const [failed, setFailed] = useState([]);
  const [dark, setDark] = useState(true);
  const [activeTab, setActiveTab] = useState('products');
  const [botDone, setBotDone] = useState(false);
  const logsEndRef = useRef(null);
  const sourceRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/status`)
      .then(r => setRunning(r.data.running === true))
      .catch(() => setRunning(false));
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addProduct = () => {
    if (products.length >= 50) return alert('Max 50 products');
    setProducts([...products, { ...emptyProduct }]);
  };

  const removeProduct = (i) => {
    setProducts(products.filter((_, idx) => idx !== i));
  };

  const updateProduct = (i, field, value) => {
    const updated = [...products];
    updated[i][field] = value;
    // 🔥 Auto-calculate comparePrice when price is typed
    if (field === 'price') {
      updated[i].comparePrice = calcComparePrice(value);
    }
    setProducts(updated);
  };

  const startBot = async () => {
    const valid = products.filter(p => p.link && p.price && p.comparePrice);
    if (valid.length === 0) return alert('Add at least one complete product');
    const formatted = valid.map(p => ({
      link: p.link,
      price: Number(p.price),
      comparePrice: Number(p.comparePrice)
    }));
    try {
      await axios.post(`${API}/start`, { products: formatted });
      setRunning(true);
      setBotDone(false);
      setLogs([]);
      setFailed([]);
      setActiveTab('logs');
      streamLogs();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start bot');
    }
  };

  const stopBot = async () => {
    if (sourceRef.current) { sourceRef.current.close(); sourceRef.current = null; }
    await axios.post(`${API}/stop`);
    setRunning(false);
  };

  const streamLogs = () => {
    if (sourceRef.current) sourceRef.current.close();
    const source = new EventSource(`${API}/logs`);
    sourceRef.current = source;
    source.onmessage = (e) => {
      setLogs(prev => [...prev, e.data]);
      if (e.data.includes('All products processed') || e.data.includes('Bot finished')) {
        setRunning(false);
        setBotDone(true);
        source.close();
        fetchFailed();
      }
    };
    source.onerror = () => { source.close(); setRunning(false); };
  };

  const fetchFailed = async () => {
    try {
      const r = await axios.get(`${API}/failed`);
      setFailed(r.data.failed);
      if (r.data.failed.length > 0) setActiveTab('failed');
    } catch {}
  };

  const clearAll = () => {
    setProducts([{ ...emptyProduct }]);
    setLogs([]);
    setFailed([]);
    setBotDone(false);
    setActiveTab('products');
  };

  const completedCount = logs.filter(l => l.includes('SUCCESS')).length;
  const failedCount = failed.length;
  const totalProducts = products.filter(p => p.link && p.price && p.comparePrice).length;

  const t = dark ? themes.dark : themes.light;

  return (
    <div style={{ minHeight: '100vh', background: t.bg, color: t.text, fontFamily: "'DM Mono', 'Fira Code', monospace", transition: 'all 0.3s ease' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${t.accent}44; border-radius: 3px; }

        .nav-tab {
          padding: 8px 20px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-family: 'DM Mono', monospace;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          transition: all 0.2s;
          border-radius: 6px;
        }

        .nav-tab:hover { background: ${t.accent}18; }
        .nav-tab.active { background: ${t.accent}22; color: ${t.accent}; }

        .product-row { animation: slideIn 0.25s ease forwards; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .input-field {
          background: ${t.inputBg};
          border: 1px solid ${t.border};
          color: ${t.text};
          border-radius: 8px;
          padding: 9px 12px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          transition: border-color 0.2s, box-shadow 0.2s;
          outline: none;
        }
        .input-field:focus {
          border-color: ${t.accent};
          box-shadow: 0 0 0 3px ${t.accent}22;
        }
        .input-field::placeholder { color: ${t.muted}; }

        .btn-primary {
          background: ${t.accent};
          color: ${dark ? '#0a0a0a' : '#fff'};
          border: none;
          border-radius: 8px;
          padding: 10px 24px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          letter-spacing: 0.05em;
          transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .btn-primary:hover { filter: brightness(1.1); transform: translateY(-1px); box-shadow: 0 4px 20px ${t.accent}44; }
        .btn-primary:active { transform: translateY(0); }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; box-shadow: none; }

        .btn-danger {
          background: #ef444422;
          color: #ef4444;
          border: 1px solid #ef444433;
          border-radius: 8px;
          padding: 10px 24px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          cursor: pointer;
          letter-spacing: 0.05em;
          transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .btn-danger:hover { background: #ef444433; transform: translateY(-1px); }

        .btn-ghost {
          background: transparent;
          color: ${t.muted};
          border: 1px solid ${t.border};
          border-radius: 8px;
          padding: 10px 20px;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          cursor: pointer;
          letter-spacing: 0.05em;
          transition: all 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .btn-ghost:hover { border-color: ${t.accent}66; color: ${t.text}; }

        .btn-icon {
          background: transparent;
          border: 1px solid ${t.border};
          color: ${t.muted};
          border-radius: 6px;
          width: 32px; height: 32px;
          cursor: pointer;
          font-size: 14px;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .btn-icon:hover { background: #ef444422; border-color: #ef444466; color: #ef4444; }

        .stat-card {
          background: ${t.card};
          border: 1px solid ${t.border};
          border-radius: 12px;
          padding: 16px 20px;
          flex: 1;
        }

        .log-line { animation: fadeIn 0.15s ease; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .pulse { animation: pulse 1.5s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

        .badge {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 2px 8px; border-radius: 20px;
          font-size: 11px; font-weight: 500; letter-spacing: 0.04em;
        }
      `}</style>

      {/* ===== HEADER ===== */}
      <header style={{ borderBottom: `1px solid ${t.border}`, padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60, position: 'sticky', top: 0, background: t.bg, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 32, height: 32, background: t.accent, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>⚡</div>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: t.text }}>IMPORTIFY BOT</div>
            <div style={{ fontSize: 10, color: t.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Automation Dashboard</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="nav-tab" style={{ color: activeTab === 'products' ? t.accent : t.muted }} onClick={() => setActiveTab('products')}>
            Products
            <span style={{ marginLeft: 6, background: t.accent + '22', color: t.accent, borderRadius: 4, padding: '1px 6px', fontSize: 10 }}>{products.length}</span>
          </button>
          <button className="nav-tab" style={{ color: activeTab === 'logs' ? t.accent : t.muted }} onClick={() => setActiveTab('logs')}>
            Logs
            {running && <span className="pulse" style={{ marginLeft: 6, width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />}
          </button>
          {failed.length > 0 && (
            <button className="nav-tab" style={{ color: activeTab === 'failed' ? '#ef4444' : t.muted }} onClick={() => setActiveTab('failed')}>
              Failed
              <span style={{ marginLeft: 6, background: '#ef444422', color: '#ef4444', borderRadius: 4, padding: '1px 6px', fontSize: 10 }}>{failed.length}</span>
            </button>
          )}
        </div>

        <button onClick={() => setDark(!dark)} style={{ background: t.card, border: `1px solid ${t.border}`, color: t.text, borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 14, fontFamily: 'DM Mono', transition: 'all 0.2s' }}>
          {dark ? '☀ Light' : '⬛ Dark'}
        </button>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>

        {/* ===== STATS ROW ===== */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
          <div className="stat-card">
            <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Queue</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 28, color: t.text }}>{totalProducts}</div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>products ready</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Completed</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 28, color: '#22c55e' }}>{completedCount}</div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>successful imports</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Failed</div>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 28, color: failedCount > 0 ? '#ef4444' : t.muted }}>{failedCount}</div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>skipped products</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
              <span className={running ? 'pulse' : ''} style={{ width: 10, height: 10, borderRadius: '50%', background: running ? '#22c55e' : botDone ? t.accent : t.border, flexShrink: 0 }} />
              <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, color: running ? '#22c55e' : t.text }}>
                {running ? 'RUNNING' : botDone ? 'DONE' : 'IDLE'}
              </span>
            </div>
            <div style={{ fontSize: 11, color: t.muted, marginTop: 6 }}>bot process</div>
          </div>
        </div>

        {/* ===== PRODUCTS TAB ===== */}
        {activeTab === 'products' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: t.text }}>Product Queue</div>
                <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>Add up to 50 Alibaba products with pricing</div>
              </div>
              <button className="btn-ghost" onClick={clearAll}>↺ Clear All</button>
            </div>

            {/* Column Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 100px 100px 36px', gap: 8, padding: '0 4px', marginBottom: 8 }}>
              <div />
              <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Alibaba Product URL</div>
              <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Price</div>
              <div style={{ fontSize: 10, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Compare <span style={{ color: t.accent, fontSize: 9 }}>AUTO</span></div>
              <div />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {products.map((p, i) => (
                <div key={i} className="product-row" style={{ display: 'grid', gridTemplateColumns: '28px 1fr 100px 100px 36px', gap: 8, alignItems: 'center' }}>
                  <div style={{ fontSize: 11, color: t.muted, textAlign: 'right', paddingRight: 4 }}>{String(i + 1).padStart(2, '0')}</div>
                  <input
                    className="input-field"
                    style={{ width: '100%' }}
                    placeholder="https://www.alibaba.com/product-detail/..."
                    value={p.link}
                    onChange={e => updateProduct(i, 'link', e.target.value)}
                  />
                  <input
                    className="input-field"
                    style={{ width: '100%' }}
                    placeholder="1000"
                    type="number"
                    value={p.price}
                    onChange={e => updateProduct(i, 'price', e.target.value)}
                  />
                  <input
                    className="input-field"
                    style={{ width: '100%', opacity: p.price ? 1 : 0.5 }}
                    placeholder="Auto"
                    type="number"
                    value={p.comparePrice}
                    onChange={e => updateProduct(i, 'comparePrice', e.target.value)}
                  />
                  <button className="btn-icon" onClick={() => removeProduct(i)}>✕</button>
                </div>
              ))}

              {/* Add Row button sits under the last row, left-aligned */}
              {products.length < 50 && (
                <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 100px 100px 36px', gap: 8 }}>
                  <div />
                  <button
                    onClick={addProduct}
                    style={{
                      background: 'transparent',
                      border: `1px dashed ${t.border}`,
                      borderRadius: 8,
                      color: t.muted,
                      fontFamily: 'DM Mono, monospace',
                      fontSize: 12,
                      padding: '8px 12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      letterSpacing: '0.05em',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.target.style.borderColor = t.accent; e.target.style.color = t.accent; }}
                    onMouseLeave={e => { e.target.style.borderColor = t.border; e.target.style.color = t.muted; }}
                  >
                    + Add row
                  </button>
                </div>
              )}
            </div>

            {/* Progress bar */}
            <div style={{ marginTop: 16, background: t.card, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ flex: 1, height: 4, background: t.border, borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ width: `${(totalProducts / 50) * 100}%`, height: '100%', background: t.accent, borderRadius: 2, transition: 'width 0.3s' }} />
              </div>
              <span style={{ fontSize: 11, color: t.muted, whiteSpace: 'nowrap' }}>{totalProducts} / 50 slots used</span>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              {!running ? (
                <button className="btn-primary" onClick={startBot} disabled={totalProducts === 0}>
                  <span>▶</span> Start Bot ({totalProducts} products)
                </button>
              ) : (
                <button className="btn-danger" onClick={stopBot}>
                  <span>⏹</span> Stop Bot
                </button>
              )}
              {running && (
                <button className="btn-ghost" onClick={() => setActiveTab('logs')}>
                  View Live Logs →
                </button>
              )}
            </div>
          </div>
        )}

        {/* ===== LOGS TAB ===== */}
        {activeTab === 'logs' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: t.text, display: 'flex', alignItems: 'center', gap: 10 }}>
                  Live Output
                  {running && <span className="badge pulse" style={{ background: '#22c55e22', color: '#22c55e' }}>● LIVE</span>}
                  {botDone && <span className="badge" style={{ background: t.accent + '22', color: t.accent }}>✓ DONE</span>}
                </div>
                <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>{logs.length} log entries</div>
              </div>
              <button className="btn-ghost" onClick={() => setLogs([])}>Clear</button>
            </div>

            <div style={{ background: dark ? '#0d0d0d' : '#f8f8f2', border: `1px solid ${t.border}`, borderRadius: 12, height: 480, overflowY: 'auto', padding: '16px 20px' }}>
              {logs.length === 0 ? (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.muted, fontSize: 13 }}>
                  No logs yet. Start the bot to see output here.
                </div>
              ) : (
                logs.map((line, i) => {
                  const color = line.includes('SUCCESS') || line.includes('✅') ? '#22c55e'
                    : line.includes('FAILED') || line.includes('ERROR') || line.includes('❌') ? '#ef4444'
                    : line.includes('CAPTCHA') ? '#f59e0b'
                    : line.includes('RETRY') ? '#a78bfa'
                    : line.includes('SYSTEM') || line.includes('🚀') ? t.accent
                    : dark ? '#a0a0a0' : '#555';
                  return (
                    <div key={i} className="log-line" style={{ fontSize: 12, lineHeight: 1.8, color, fontFamily: 'DM Mono, monospace' }}>
                      {line}
                    </div>
                  );
                })
              )}
              <div ref={logsEndRef} />
            </div>

            {!running && botDone && (
              <div style={{ marginTop: 12, padding: '12px 16px', background: '#22c55e11', border: '1px solid #22c55e33', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: '#22c55e' }}>✅ Bot finished — {completedCount} products imported successfully</span>
                <button className="btn-ghost" onClick={() => { setActiveTab('products'); }}>← Back to Queue</button>
              </div>
            )}
          </div>
        )}

        {/* ===== FAILED TAB ===== */}
        {activeTab === 'failed' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18, color: t.text }}>Failed Products</div>
              <div style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>These products were skipped after max retries</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {failed.map((link, i) => (
                <div key={i} style={{ background: t.card, border: '1px solid #ef444433', borderRadius: 10, padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ color: '#ef4444', fontSize: 16 }}>✕</span>
                    <span style={{ fontSize: 12, color: t.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link}</span>
                  </div>
                  <a href={link} target="_blank" rel="noreferrer" style={{ color: t.accent, fontSize: 12, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    Open ↗
                  </a>
                </div>
              ))}
            </div>

            <button className="btn-ghost" style={{ marginTop: 16 }} onClick={() => {
              const failedAsProducts = failed.map(link => ({ link, price: '', comparePrice: '' }));
              setProducts(failedAsProducts);
              setFailed([]);
              setActiveTab('products');
            }}>
              ↺ Retry Failed Products
            </button>
          </div>
        )}
      </main>

      {/* ===== FOOTER ===== */}
      <footer style={{ borderTop: `1px solid ${t.border}`, padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 40 }}>
        <span style={{ fontSize: 11, color: t.muted }}>IMPORTIFY BOT v2.0 — Alibaba → Shopify Automation</span>
        <span style={{ fontSize: 11, color: t.muted }}>localhost:9222 → CDP</span>
      </footer>
    </div>
  );
}

const themes = {
  dark: {
    bg: '#0f0f0f',
    card: '#1a1a1a',
    border: '#2a2a2a',
    text: '#f0f0f0',
    muted: '#666',
    accent: '#00e5b4',
    inputBg: '#141414',
  },
  light: {
    bg: '#fafafa',
    card: '#ffffff',
    border: '#e8e8e8',
    text: '#111111',
    muted: '#999',
    accent: '#0066ff',
    inputBg: '#f5f5f5',
  }
};
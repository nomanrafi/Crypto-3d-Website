// Session #37 — instant crypto ⇄ crypto/USD converter using the same live/fallback prices.
import { ArrowDownUp, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { COINS } from '../../data/coins';
import { fmtUsd, type Market } from '../../hooks/useCoinData';
import { useTween } from '../../hooks/useTween';
import { CoinIcon } from './CoinIcon';

const USD = { id: 'usd', ticker: 'USD', name: 'US Dollar' };
const ASSETS = [...COINS.map((c) => ({ id: c.id, ticker: c.ticker, name: c.name })), USD];

function fmtAmt(v: number) {
  if (!Number.isFinite(v)) return '0';
  const d = v >= 1000 ? 2 : v >= 1 ? 4 : 6;
  return v.toLocaleString('en-US', { maximumFractionDigits: d });
}

function AssetSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="asset-select">
      <span className="sr-only">{label}</span>
      {value === 'usd' ? <span className="usd-dot">$</span> : <CoinIcon id={value} size={28} />}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {ASSETS.map((a) => <option key={a.id} value={a.id}>{a.ticker}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" className="asset-select__chev" />
    </label>
  );
}

export function Converter({ data }: { data: Record<string, Market> }) {
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('btc');
  const [to, setTo] = useState('usd');
  const [spin, setSpin] = useState(0);
  const price = (id: string) => (id === 'usd' ? 1 : data[id].price);
  const rate = price(from) / price(to);
  const amt = parseFloat(amount) || 0;
  const out = useTween(amt * rate, 500);
  const tick = (id: string) => ASSETS.find((a) => a.id === id)!.ticker;

  const swap = () => { setFrom(to); setTo(from); setSpin((s) => s + 180); };

  return (
    <div className="tool glass" aria-labelledby="conv-title">
      <div className="tool__head">
        <h3 id="conv-title">Instant converter</h3>
        <span className="pill-live"><i /> Live rates</span>
      </div>
      <div className="conv__box">
        <span className="conv__label">You pay</span>
        <div className="conv__row">
          <input
            inputMode="decimal" value={amount} aria-label="Amount"
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
          />
          <AssetSelect value={from} onChange={(v) => { if (v === to) setTo(from); setFrom(v); }} label="From asset" />
        </div>
        <div className="chips">
          {[0.1, 0.5, 1, 5, 10].map((v) => (
            <button key={v} className={'chip ' + (amt === v ? 'is-on' : '')} onClick={() => setAmount(String(v))}>{v}</button>
          ))}
        </div>
      </div>
      <button className="conv__swap" onClick={swap} aria-label="Swap assets" style={{ transform: `rotate(${spin}deg)` }}>
        <ArrowDownUp size={18} />
      </button>
      <div className="conv__box">
        <span className="conv__label">You get</span>
        <div className="conv__row">
          <output className="conv__out tabular">{fmtAmt(out)}</output>
          <AssetSelect value={to} onChange={(v) => { if (v === from) setFrom(to); setTo(v); }} label="To asset" />
        </div>
      </div>
      <p className="muted small conv__rate tabular">
        1 {tick(from)} = {fmtAmt(rate)} {tick(to)} · ≈ {fmtUsd(amt * price(from))}
      </p>
    </div>
  );
}

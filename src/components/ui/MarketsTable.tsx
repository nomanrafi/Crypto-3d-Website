// Section D — markets table for the 6 coins (live data with fallback).
import { COINS } from '../../data/coins';
import { fmtBig, fmtUsd, type Market } from '../../hooks/useCoinData';
import { scrollToCoin } from '../../hooks/useScrollProgress';
import { Button } from './Button';
import { CoinIcon } from './CoinIcon';
import { Sparkline } from './Sparkline';

export function MarketsTable({ data }: { data: Record<string, Market> }) {
  return (
    <section id="markets" className="section markets" aria-labelledby="markets-title">
      <div className="section__head">
        <p className="eyebrow"><span className="eyebrow__star">✦</span> <span className="eyebrow__line" /> MARKETS</p>
        <h2 id="markets-title" className="section__title">Today's <b>top assets</b></h2>
      </div>
      <div className="table-wrap glass">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Asset</th>
              <th scope="col" className="r">Price</th>
              <th scope="col" className="r">24h</th>
              <th scope="col" className="r hide-sm">Market cap</th>
              <th scope="col" className="hide-sm">Last 7d</th>
              <th scope="col"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {COINS.map((c, i) => {
              const m = data[c.id];
              const up = m.change24h >= 0;
              return (
                <tr key={c.id}>
                  <td className="muted">{i + 1}</td>
                  <td>
                    <button className="asset" onClick={() => scrollToCoin(i)} aria-label={`Show ${c.name} in 3D`}>
                      <CoinIcon id={c.id} size={32} />
                      <span>{c.name}</span>
                      <span className="muted small">{c.ticker}</span>
                    </button>
                  </td>
                  <td className="r tabular">{fmtUsd(m.price)}</td>
                  <td className={'r tabular ' + (up ? 'change--up' : 'change--down')}>
                    {up ? '+' : '−'}{Math.abs(m.change24h).toFixed(2)}%
                  </td>
                  <td className="r tabular hide-sm">{fmtBig(m.marketCap)}</td>
                  <td className="hide-sm"><Sparkline data={m.sparkline} width={110} height={32} /></td>
                  <td className="r"><Button size="sm" variant="ghost">Trade</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

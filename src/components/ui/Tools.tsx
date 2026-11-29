// Session #37 — "Smart tools" section: converter + staking calculator side by side.
import type { Market } from '../../hooks/useCoinData';
import { Converter } from './Converter';
import { EarnCalculator } from './EarnCalculator';
import { SectionHead } from './SectionHead';

export function Tools({ data }: { data: Record<string, Market> }) {
  return (
    <section id="tools" className="section tools" aria-labelledby="tools-title">
      <SectionHead eyebrow="SMART TOOLS" id="tools-title" sub="Play with live prices — convert any pair instantly or estimate what staking could earn you.">
        Plan your next <b>move</b>
      </SectionHead>
      <div className="tools__grid">
        <Converter data={data} />
        <EarnCalculator />
      </div>
    </section>
  );
}

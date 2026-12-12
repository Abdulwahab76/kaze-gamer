import { TICKER_ITEMS } from '@/lib/kaze-data';

export default function NeonTicker() {
  const repeatedItems = [...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      aria-label="Creator performance highlights"
      className="my-8 -rotate-1 bg-primary text-on-primary border-y border-on-primary py-2 overflow-hidden"
    >
      <div className="kaze-marquee-track font-headline text-base font-bold uppercase tracking-wide whitespace-nowrap">
        {repeatedItems.map((item, idx) => (
          <span key={`${item}-${idx}`} className="inline-flex items-center">
            <span className="mx-6 tabular-nums">{item}</span>
            <span aria-hidden="true">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

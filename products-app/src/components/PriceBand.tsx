import { inr } from "@/lib/format";
import type { Pricing } from "@/lib/types";

type Props = {
  pricing: Pricing | null | undefined;
  compact?: boolean;
  className?: string;
};

export function PriceBand({ pricing, compact, className = "" }: Props) {
  if (!pricing) {
    return <span className={`price-band ${className}`}>Quote required</span>;
  }

  return (
    <div className={`price-band ${compact ? "price-band--compact" : ""} ${className}`}>
      <div className="price-band__market" aria-label="Market price band">
        <span>
          <em>Min</em> {inr(pricing.marketMin)}
        </span>
        <span>
          <em>Avg</em> {inr(pricing.marketAvg)}
        </span>
        <span>
          <em>Max</em> {inr(pricing.marketMax)}
        </span>
      </div>
      <div className="price-band__shebi">
        <span className="price-band__shebi-label">Shebi price</span>
        <strong>{inr(pricing.shebiPrice)}</strong>
      </div>
    </div>
  );
}

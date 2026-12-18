import { inr } from "@/lib/format";
import type { Pricing } from "@/lib/types";

type Props = {
  pricing: Pricing | null | undefined;
  compact?: boolean;
  className?: string;
};

export function PriceBand({ pricing, compact, className = "" }: Props) {
  if (!pricing || pricing.shebiPrice == null) {
    return <span className={`price-display ${className}`}>Quote required</span>;
  }

  return (
    <div className={`price-display ${compact ? "price-display--compact" : ""} ${className}`}>
      <span className="price-display__label">Price</span>
      <strong>{inr(pricing.shebiPrice)}</strong>
    </div>
  );
}

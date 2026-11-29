import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/paxprice-logo-clear.png.asset.json";

export function PaxPriceLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className={`brand-logo${compact ? " brand-logo-compact" : ""}`} aria-label="PAXPrice — início">
      <img className="brand-image" src={logoAsset.url} alt="PAX PRICE" width={1705} height={275} />
    </Link>
  );
}

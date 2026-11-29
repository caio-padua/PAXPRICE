import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/paxprice-logo.png.asset.json";

export function PaxPriceLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className={`brand-logo${compact ? " brand-logo-compact" : ""}`} aria-label="PAXPrice — início">
      <img className="brand-image" src={logoAsset.url} alt="PAX PRICE" width={1595} height={243} />
    </Link>
  );
}

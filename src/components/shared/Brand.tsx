import { Link } from "react-router-dom";
import { RibbonMark } from "./RibbonMark";
import "@fontsource-variable/bricolage-grotesque";

export function Brand({
  to = "/",
  compact = false,
}: {
  to?: string;
  compact?: boolean;
}) {
  return (
    <Link
      to={to}
      className="brand"
      aria-label="AuraFlow home"
      style={{
        fontFamily: '"Bricolage Grotesque Variable", sans-serif',
        fontWeight: 650,
        letterSpacing: "-.06em",
      }}
    >
      <span className="brand-mark" style={{ width: 44, color: "#084cff" }}>
        <RibbonMark style={{ width: 44, height: 30 }} />
      </span>
      {!compact && (
        <span>
          <span className="brand-aura" style={{ color: "#084cff" }}>
            Aura
          </span>
          <span className="brand-flow" style={{ color: "#ff702b" }}>
            Flow
          </span>
        </span>
      )}
    </Link>
  );
}

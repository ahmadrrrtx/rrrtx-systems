import "./system-art.css";

/**
 * Pure CSS/HTML diagram art — no images, no network requests, no pretending
 * these are screenshots. Each kind is a small, literal diagram of the system it
 * sits next to, drawn in ink on the card's own surface so it reads as part of
 * the card rather than an illustration pasted on it.
 */
export function SystemArt({ kind }: { kind: "desk" | "storefront" | "agent" | "platform" }) {
  if (kind === "desk") {
    return (
      <div className="sa sa-desk" role="presentation">
        <div className="sa-desk-head">
          <span className="sa-dot" />
          WhatsApp · 4 languages
        </div>
        <div className="sa-bubble sa-bubble-in">AC not cooling — Business Bay, today?</div>
        <div className="sa-bubble sa-bubble-out">
          Booked · 10:00 today
          <span>EN · AR · HI · UR</span>
        </div>
        <div className="sa-desk-rows">
          <span>
            <i>Jobs booked</i>
            <b>18</b>
          </span>
          <span>
            <i>Handoffs</i>
            <b>3</b>
          </span>
          <span>
            <i>Digest</i>
            <b>07:00</b>
          </span>
        </div>
      </div>
    );
  }

  if (kind === "storefront") {
    return (
      <div className="sa sa-shop" role="presentation">
        <div className="sa-shop-top">
          <b>
            STORE <span>/ 01</span>
          </b>
          <em>COD ✓</em>
        </div>
        <div className="sa-shop-hero">
          <span className="sa-swatch" />
          <div>
            <i>FEATURED</i>
            <strong>Seven category stores</strong>
            <em>cart · COD · courier</em>
          </div>
        </div>
        <div className="sa-shop-grid">
          {[0, 1, 2, 3].map((tile) => (
            <span key={tile} />
          ))}
        </div>
        <div className="sa-shop-foot">
          <span className="sa-pill">WhatsApp order</span>
          <span>15K+ orders</span>
        </div>
      </div>
    );
  }

  if (kind === "agent") {
    return (
      <div className="sa sa-flow" role="presentation">
        {["FORM", "HTTP", "GMAIL"].map((node, index) => (
          <div key={node} className="sa-node" data-on={index === 1 ? "true" : "false"}>
            <span>0{index + 1}</span>
            {node}
          </div>
        ))}
        <div className="sa-flow-note">
          <span>3 modules · scheduled</span>
          <span className="sa-pill">90s</span>
        </div>
        <div className="sa-flow-log">
          <span>✓ 19 new items</span>
          <span>$0.00 API</span>
        </div>
      </div>
    );
  }

  return (
    <div className="sa sa-platform" role="presentation">
      <div className="sa-pl-top">
        <b>rrrtx/systems</b>
        <span>OWNED</span>
      </div>
      <div className="sa-pl-tree">
        <span data-depth="0">app/</span>
        <span data-depth="1">dashboard</span>
        <span data-depth="1">api</span>
        <span data-depth="0">db/</span>
        <span data-depth="1">schema · turso</span>
      </div>
      <div className="sa-pl-foot">
        <span className="sa-pill">source handed over</span>
        <span>Next.js</span>
      </div>
    </div>
  );
}

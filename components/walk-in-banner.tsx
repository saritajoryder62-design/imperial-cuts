const MESSAGE = "We accept walk-ins · Everyone welcome · See you all soon!!";

/** One run of the message, repeated so it fills wide screens. */
function Run({ hidden }: { hidden?: boolean }) {
  return (
    <div className="walkin-run" aria-hidden={hidden || undefined}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="walkin-item" aria-hidden={i > 0 || undefined}>
          {MESSAGE}
          <span className="walkin-dot" aria-hidden="true">✦</span>
        </span>
      ))}
    </div>
  );
}

/**
 * Gold strip above the header with a scrolling walk-in message.
 * Two identical runs side by side make the loop seamless. Under reduced
 * motion the text stops and sits centred.
 */
export function WalkInBanner() {
  return (
    <div className="walkin-banner bg-gold text-ink" role="region" aria-label="Walk-ins welcome">
      <div className="walkin-track">
        <Run />
        <Run hidden />
      </div>
    </div>
  );
}

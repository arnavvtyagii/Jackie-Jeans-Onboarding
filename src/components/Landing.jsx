export default function Landing({ onManual, onVoice }) {
  return (
    <div className="landing">
      <div style={{ textAlign: "center", marginBottom: "auto", paddingTop: "3rem" }}>
        <div className="landing-logo">
          Jackie <span>Jeans</span>
        </div>
        <div className="landing-tagline">Fit Intelligence</div>
      </div>

      <div style={{ textAlign: "center", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <h1 className="landing-headline">
          Jeans that actually fit, the first time.
        </h1>
        <p className="landing-sub">
          A 2-minute quiz — and we'll know your perfect fit. No guessing, no returns.
        </p>

        <div className="landing-cta-group">
          <button className="btn-primary accent" onClick={onVoice}>
            <span>🎙</span> Talk to your stylist
          </button>

          <div className="or-divider">or</div>

          <button className="btn-primary denim" onClick={onManual}>
            <span>✏️</span> Fill out the quiz yourself
          </button>
        </div>
      </div>

      <p style={{ color: "var(--muted)", fontSize: "0.75rem", marginTop: "2.5rem", letterSpacing: "0.05em" }}>
        Your information is private and never shared.
      </p>
    </div>
  );
}

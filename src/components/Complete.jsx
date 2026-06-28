import { useEffect } from "react";

export default function Complete({ answers }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      // Build query string to carry fit profile
      const params = new URLSearchParams();
      if (answers.height) params.set("height", answers.height);
      if (answers.waist) params.set("waist", answers.waist);
      if (answers.hip) params.set("hip", answers.hip);
      if (answers.waistFit) params.set("waistFit", answers.waistFit);
      if (answers.rise) params.set("rise", answers.rise);
      if (answers.thighFit) params.set("thighFit", answers.thighFit);
      if (answers.frustration) params.set("frustration", answers.frustration);
      window.location.href = `https://jackie-jeans.vercel.app/?${params.toString()}`;
    }, 3000);
    return () => clearTimeout(timer);
  }, [answers]);

  return (
    <div className="complete-screen">
      <div className="complete-icon">✦</div>
      <h1 className="complete-title">Your fit profile is ready.</h1>
      <p className="complete-sub">
        Taking you to Jackie Jeans now — where we'll show you jeans made for exactly your measurements.
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "var(--muted)", fontSize: "0.8rem" }}>
        <span style={{ display: "inline-block", width: "16px", height: "16px", border: "2px solid var(--accent)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        Redirecting...
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

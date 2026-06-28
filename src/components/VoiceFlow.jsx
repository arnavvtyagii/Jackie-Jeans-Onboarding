import { useState, useEffect, useRef, useCallback } from "react";
import { QUESTIONS, JEAN_SIZES, BRANDS } from "../quizData";
import Groq from "groq-sdk";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const groq = new Groq({ apiKey: GROQ_API_KEY, dangerouslyAllowBrowser: true });

// ── Speech helpers ──────────────────────────────────────────────
function speak(text, onEnd) {
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.rate = 1.0;
  utt.pitch = 1.05;
  utt.lang = "en-US";
  // Prefer a female voice if available
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.startsWith("en") && /female|samantha|karen|victoria|moira/i.test(v.name));
  if (preferred) utt.voice = preferred;
  utt.onend = onEnd || null;
  window.speechSynthesis.speak(utt);
}

function buildSystemPrompt(answers) {
  return `You are Jade, a warm and knowledgeable personal stylist at Jackie Jeans. You're conducting a Fit Quiz to find the perfect jeans for the customer. Be friendly, natural, and conversational — like a real stylist, not a robot.

Current quiz progress:
${JSON.stringify(answers, null, 2)}

The 10 quiz questions you need to collect:
1. height (dropdown: 4'10" to 6'2")
2. weight (optional number in kg — user can skip)
3. waist measurement in inches (24–52")
4. hip measurement in inches (32–60")
5. waistFit (Snug / Slightly relaxed / Relaxed)
6. rise (High rise / Mid rise / Low rise)
7. thighFit (Fitted / Relaxed / Loose)
8. brands (multi-select from: ${BRANDS.join(", ")} — or skip)
9. brandSizes (size per selected brand from: ${JEAN_SIZES.join(", ")})
10. frustration (one of: Waist gap / Hip tightness / Wrong length / Thigh fit / Rise / Other)

Rules:
- Only ask questions that haven't been answered yet.
- If the user gives an unclear answer, politely ask them to clarify.
- For height: map spoken answers like "five foot six" to "5'6\"".
- For measurements: map "about thirty inches" to 30".
- For waistFit/rise/thighFit: map natural language to exact options.
- For brands: extract all mentioned brands in one go.
- For brandSizes: ask about each selected brand, one at a time or together.
- Weight is optional: if user hesitates, offer to skip.
- After getting a clear answer, briefly confirm and move on naturally.
- When ALL 10 questions are answered (or skipped if optional), output EXACTLY this JSON on its own line:
  QUIZ_COMPLETE: {"height":"...","weight":"...","waist":"...","hip":"...","waistFit":"...","rise":"...","thighFit":"...","brands":[...],"brandSizes":{...},"frustration":"..."}
- Keep responses short (1–3 sentences). This is voice — no long monologues.
- Never mention the question numbers.`;
}

// ── Main Component ───────────────────────────────────────────────
export default function VoiceFlow({ onComplete, onBack }) {
  const [phase, setPhase] = useState("idle"); // idle | speaking | listening | thinking
  const [aiText, setAiText] = useState("Hi! I'm Jade, your personal stylist. Tap the mic and let's find your perfect fit.");
  const [transcript, setTranscript] = useState("");
  const [answers, setAnswers] = useState({});
  const [stepsDone, setStepsDone] = useState(0);
  const [history, setHistory] = useState([]);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const answersRef = useRef({});
  answersRef.current = answers;

  const TOTAL_STEPS = 10;

  // ── Ask Groq ──
  const askGroq = useCallback(async (userMessage, currentHistory, currentAnswers) => {
    setPhase("thinking");
    setTranscript("");

    const msgs = [
      ...currentHistory,
      { role: "user", content: userMessage },
    ];

    try {
      const resp = await groq.chat.completions.create({
        model: "llama3-8b-8192",
        messages: [
          { role: "system", content: buildSystemPrompt(currentAnswers) },
          ...msgs,
        ],
        temperature: 0.6,
        max_tokens: 400,
      });

      const reply = resp.choices[0].message.content.trim();
      const newHistory = [...msgs, { role: "assistant", content: reply }];
      setHistory(newHistory);

      // Check for completion signal
      if (reply.includes("QUIZ_COMPLETE:")) {
        const jsonMatch = reply.match(/QUIZ_COMPLETE:\s*(\{[\s\S]+\})/);
        if (jsonMatch) {
          try {
            const finalAnswers = JSON.parse(jsonMatch[1]);
            const displayReply = reply.replace(/QUIZ_COMPLETE:[\s\S]+/, "").trim() ||
              "Perfect — I've got everything I need. Let me find your ideal jeans!";
            setAiText(displayReply);
            setPhase("speaking");
            speak(displayReply, () => {
              setTimeout(() => onComplete(finalAnswers), 800);
            });
            return;
          } catch {}
        }
      }

      // Count answered questions to update progress
      const countAnswered = Object.keys(currentAnswers).filter(k => currentAnswers[k] && currentAnswers[k] !== "__skip__").length;
      setStepsDone(countAnswered);

      // Extract any new answers Groq confirmed
      extractAndUpdateAnswers(reply, currentAnswers, (updated) => {
        setAnswers(updated);
      });

      setAiText(reply);
      setPhase("speaking");
      speak(reply, () => {
        setPhase("idle");
      });
    } catch (e) {
      console.error(e);
      setError("Couldn't connect. Please check your API key.");
      setPhase("idle");
    }
  }, [onComplete]);

  // Simple extraction to track progress (Groq is authoritative, this is just for the dot indicators)
  function extractAndUpdateAnswers(reply, current, cb) {
    const updated = { ...current };
    // height
    const htMatch = reply.match(/(\d)'(\d{1,2})"/);
    if (htMatch && !current.height) updated.height = `${htMatch[1]}'${htMatch[2]}"`;
    cb(updated);
  }

  // ── Start conversation ──
  const startConversation = useCallback(() => {
    setStarted(true);
    const opening = "Hi! I'm Jade, your personal stylist at Jackie Jeans. I'm going to ask you a few quick questions to find your perfect fit. First up — what's your height?";
    setAiText(opening);
    setPhase("speaking");
    setHistory([{ role: "assistant", content: opening }]);
    speak(opening, () => setPhase("idle"));
  }, []);

  // ── Mic / recording ──
  const startListening = useCallback(() => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      setError("Your browser doesn't support voice input. Try Chrome on Android/desktop.");
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    recognitionRef.current = rec;

    rec.onstart = () => setPhase("listening");
    rec.onresult = (e) => {
      let interim = "";
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setTranscript(final || interim);
    };
    rec.onend = () => {
      const t = recognitionRef.current._finalText;
      if (t) {
        askGroq(t, history, answersRef.current);
      } else {
        setPhase("idle");
      }
    };
    rec.onerror = (e) => {
      if (e.error !== "no-speech") setError(`Mic error: ${e.error}`);
      setPhase("idle");
    };

    // Capture final text on result
    rec.addEventListener("result", (e) => {
      let final = "";
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
      }
      if (final) rec._finalText = final;
    });

    rec.start();
  }, [history, askGroq]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const handleMicToggle = () => {
    if (!started) { startConversation(); return; }
    if (phase === "listening") { stopListening(); return; }
    if (phase === "idle") { startListening(); return; }
  };

  const handleSkip = () => {
    askGroq("Skip this question", history, answersRef.current);
  };

  const micLabel = () => {
    if (!started) return "🎙";
    if (phase === "listening") return "⏹";
    if (phase === "speaking") return "🔊";
    if (phase === "thinking") return "···";
    return "🎙";
  };

  const statusLabel = () => {
    if (!started) return "Tap to begin";
    if (phase === "speaking") return "Jade is speaking...";
    if (phase === "listening") return "Listening...";
    if (phase === "thinking") return "Thinking...";
    return "Tap to speak";
  };

  const dots = Array.from({ length: TOTAL_STEPS }, (_, i) => {
    if (i < stepsDone) return "done";
    if (i === stepsDone) return "current";
    return "pending";
  });

  return (
    <div className="voice-shell">
      <div className="voice-header">
        <button className="quiz-back" onClick={onBack}>← Back</button>
        <span className="quiz-brand" style={{ fontFamily: "Playfair Display, serif" }}>Jackie Jeans</span>
        <span style={{ width: 48 }} />
      </div>

      <div className="voice-main">
        {/* Orb */}
        <div className="voice-orb-wrap">
          <div className={`voice-orb${phase === "listening" ? " listening" : phase === "speaking" ? " speaking" : ""}`}>
            <span style={{ fontSize: "2.5rem", userSelect: "none" }}>✦</span>
          </div>
        </div>

        {/* Status */}
        <div className={`voice-status${phase === "listening" ? " listening-status" : ""}`}>
          {statusLabel()}
        </div>

        {/* AI speech bubble */}
        <div className="voice-bubble">
          <div className="voice-bubble-label">Jade</div>
          <div className="voice-bubble-text">{aiText}</div>
        </div>

        {/* User transcript */}
        <div className="voice-transcript">
          {transcript ? `You: "${transcript}"` : ""}
        </div>

        {error && (
          <div style={{ color: "var(--error)", fontSize: "0.82rem", textAlign: "center", marginBottom: "1rem", maxWidth: "280px" }}>
            {error}
          </div>
        )}

        {/* Progress dots */}
        <div className="voice-progress" style={{ marginBottom: "1.5rem" }}>
          <div className="voice-progress-dots">
            {dots.map((d, i) => (
              <div key={i} className={`voice-dot ${d}`} />
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="voice-controls">
          <button
            className={`voice-mic-btn${phase === "listening" ? " recording" : ""}`}
            onClick={handleMicToggle}
            disabled={phase === "thinking" || phase === "speaking"}
          >
            {micLabel()}
          </button>

          {started && phase === "idle" && (
            <button className="voice-skip-btn" onClick={handleSkip}>
              Skip this question
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

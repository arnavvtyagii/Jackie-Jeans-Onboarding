import { useState } from "react";
import Landing from "./components/Landing";
import ManualFlow from "./components/ManualFlow";
import VoiceFlow from "./components/VoiceFlow";
import Complete from "./components/Complete";
import "./index.css";

export default function App() {
  const [screen, setScreen] = useState("landing"); // landing | manual | voice | complete
  const [answers, setAnswers] = useState({});

  const handleComplete = (finalAnswers) => {
    setAnswers(finalAnswers);
    setScreen("complete");
  };

  if (screen === "landing") return <Landing onManual={() => setScreen("manual")} onVoice={() => setScreen("voice")} />;
  if (screen === "manual") return <ManualFlow onComplete={handleComplete} onBack={() => setScreen("landing")} />;
  if (screen === "voice") return <VoiceFlow onComplete={handleComplete} onBack={() => setScreen("landing")} />;
  if (screen === "complete") return <Complete answers={answers} />;
}

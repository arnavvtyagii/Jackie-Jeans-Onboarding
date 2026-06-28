import { useState } from "react";
import { QUESTIONS, JEAN_SIZES } from "../quizData";

function QuestionRenderer({ question, value, onChange, answers }) {
  if (question.type === "dropdown") {
    return (
      <div className="select-wrap">
        <select
          className="select-input"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>Select...</option>
          {question.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <span className="select-arrow">▾</span>
      </div>
    );
  }

  if (question.type === "number") {
    return (
      <>
        <div className="number-wrap">
          <input
            type="number"
            className="number-input"
            placeholder="e.g. 65"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            min={30}
            max={300}
          />
          <span className="number-unit">{question.unit}</span>
        </div>
        {question.skippable && (
          <button className="skip-link" onClick={() => onChange("__skip__")}>
            Skip this question
          </button>
        )}
      </>
    );
  }

  if (question.type === "choice") {
    return (
      <div className="choice-grid">
        {question.options.map((opt) => (
          <button
            key={opt}
            className={`choice-btn${value === opt ? " selected" : ""}`}
            onClick={() => onChange(opt)}
          >
            {opt}
            {value === opt && <span>✓</span>}
          </button>
        ))}
      </div>
    );
  }

  if (question.type === "multiselect") {
    const selected = value || [];
    const toggle = (opt) => {
      if (selected.includes(opt)) {
        onChange(selected.filter((s) => s !== opt));
      } else {
        onChange([...selected, opt]);
      }
    };
    return (
      <>
        <div className="multi-grid">
          {question.options.map((opt) => (
            <button
              key={opt}
              className={`multi-btn${selected.includes(opt) ? " selected" : ""}`}
              onClick={() => toggle(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
        {question.skippable && (
          <button className="skip-link" onClick={() => onChange("__skip__")}>
            None of these / Skip
          </button>
        )}
      </>
    );
  }

  if (question.type === "brandsizes") {
    const selectedBrands = answers.brands || [];
    if (!selectedBrands.length || selectedBrands === "__skip__") return null;
    const sizeMap = value || {};
    return (
      <div className="brand-size-list">
        {selectedBrands.map((brand) => (
          <div key={brand} className="brand-size-row">
            <span className="brand-name-label">{brand}</span>
            <select
              className="brand-size-select"
              value={sizeMap[brand] || ""}
              onChange={(e) =>
                onChange({ ...sizeMap, [brand]: e.target.value })
              }
            >
              <option value="" disabled>Size</option>
              {JEAN_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

export default function ManualFlow({ onComplete, onBack }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  // Build visible questions (skip brandSizes if no brands selected)
  const visibleQuestions = QUESTIONS.filter((q) => {
    if (q.id === "brandSizes") {
      const brands = answers.brands;
      return brands && brands !== "__skip__" && brands.length > 0;
    }
    return true;
  });

  const question = visibleQuestions[step];
  const value = answers[question.id];
  const total = visibleQuestions.length;
  const progress = ((step) / total) * 100;

  const isAnswered = () => {
    if (!question.required && question.type !== "brandsizes") return true;
    if (!value) return false;
    if (question.type === "number") return value === "__skip__" || (value && value > 0);
    if (question.type === "multiselect") return value === "__skip__" || (Array.isArray(value) && value.length > 0);
    if (question.type === "brandsizes") {
      const brands = answers.brands;
      if (!brands || brands === "__skip__") return true;
      return brands.every((b) => value && value[b]);
    }
    return !!value;
  };

  const handleNext = () => {
    if (step < total - 1) {
      setStep(step + 1);
    } else {
      onComplete(answers);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
    else onBack();
  };

  return (
    <div className="quiz-shell">
      <div className="quiz-header">
        <button className="quiz-back" onClick={handleBack}>
          ← Back
        </button>
        <span className="quiz-brand">Jackie Jeans</span>
        <span className="quiz-step">{step + 1} / {total}</span>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="question-area fade-in" key={question.id}>
        <div className="q-number">Question {question.number}</div>
        <h2 className="q-text">{question.text}</h2>
        {question.subtitle && (
          <p className="q-subtitle">{question.subtitle}</p>
        )}
        {!question.subtitle && <div style={{ marginBottom: "2rem" }} />}

        <QuestionRenderer
          question={question}
          value={value}
          onChange={(v) => setAnswers({ ...answers, [question.id]: v })}
          answers={answers}
        />
      </div>

      <div className="quiz-footer">
        <button
          className="btn-next"
          onClick={handleNext}
          disabled={!isAnswered()}
        >
          {step < total - 1 ? "Continue" : "See my fit →"}
        </button>
      </div>
    </div>
  );
}

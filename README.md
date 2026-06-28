# Jackie Jeans — Fit Quiz Onboarding

A mobile-first onboarding experience with two flows:
1. **Manual Quiz** — guided step-by-step form
2. **AI Voice Quiz** — conversational voice quiz powered by Groq (LLaMA 3)

## Stack
- React + Vite
- Groq SDK (LLaMA 3 8B) for AI conversation
- Web Speech API for voice I/O (speak + listen)
- Vercel for deployment

## Notes
- Voice works best on Chrome (Android or desktop)
- Redirects to https://jackie-jeans.vercel.app/ with fit profile in query params

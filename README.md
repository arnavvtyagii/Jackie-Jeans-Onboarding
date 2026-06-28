# Jackie Jeans — Fit Quiz Onboarding

A mobile-first onboarding experience with two flows:
1. **Manual Quiz** — guided step-by-step form
2. **AI Voice Quiz** — conversational voice quiz powered by Groq (LLaMA 3)

## Stack
- React + Vite
- Groq SDK (LLaMA 3 8B) for AI conversation
- Web Speech API for voice I/O (speak + listen)
- Vercel for deployment

## Setup

### 1. Install
npm install

### 2. Add your Groq API key
Create .env file:
VITE_GROQ_API_KEY=your_groq_api_key_here

Get your key from: https://console.groq.com

### 3. Run locally
npm run dev

### 4. Deploy to Vercel
- Push to GitHub
- Import repo in vercel.com
- Add VITE_GROQ_API_KEY in Vercel Environment Variables
- Deploy

## Notes
- Voice works best on Chrome (Android or desktop)
- Redirects to https://jackie-jeans.vercel.app/ with fit profile in query params

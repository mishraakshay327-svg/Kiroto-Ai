# ⚡ KIROTO AI

Premium neumorphic AI chat website — Next.js + Node.js (API routes), Gemini free API, no database (localStorage se hi chats/memory save hoti hain).

## Setup (5 steps)

1. **Node.js install karo** (agar pehle se nahi hai): https://nodejs.org (LTS version lo)

2. **Free Gemini API key lo**:
   - Jaao https://aistudio.google.com
   - Google account se login karo
   - "Get API Key" → "Create API Key" pe click karo
   - Key copy kar lo (`AIzaSy...` jaisi dikhegi)

3. **Key ko project mein daalo**:
   - Is folder mein `.env.local.example` file ko copy karke naam `.env.local` rakho
   - Usme apni key paste karo:
     ```
     GEMINI_API_KEY=AIzaSy...tumhari_key_yahan
     ```

4. **Install + run**:
   ```bash
   npm install
   npm run dev
   ```

5. Browser mein kholo: **http://localhost:3000**

## Kya-kya bana hua hai (Phase 1)

- Landing page (hero, features, companion preview)
- `/chat` page — 13 AI companions, 12 moods, 3 languages (English/Hindi/Hinglish)
- Gemini API se real replies (key server pe hidden rehti hai, browser mein kabhi nahi jaati)
- Voice input (bolke type) aur voice output (AI bolke sunayega) — browser ka built-in feature, free
- Dark/Light neumorphism theme, mesh gradient background, glow animations
- Chat history + memory (naam) — sab tumhare browser ke localStorage mein, koi database nahi
- Copy message, Regenerate, Retry, Stop generation, Search within chat, Clear chat

## Baad mein add kar sakte hain (batana jo chahiye)

- Login/accounts (agar cross-device sync chahiye to database lagegi)
- Image upload / PDF chat / image generation
- More AI providers (OpenAI, Claude, etc. — abhi sirf Gemini free hai)
- Admin panel
- Prompt library page

## Deploy (free hosting)

Sabse aasan: **Vercel** (jinhone Next.js banaya hai, unhi ki hosting — free tier hai)
1. https://vercel.com pe GitHub se login karo
2. Ye project GitHub pe push karo
3. Vercel mein "Import Project" karo
4. Settings → Environment Variables mein `GEMINI_API_KEY` add karo
5. Deploy — live link mil jayegi

## Built by

Akshay Mishra — mishraakshay327@gmail.com

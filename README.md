# 🎙️ Fish Mic // Executive Voice Studio

An institutional-grade, minimal voice generation studio inspired by ChatGPT Enterprise, powered by **Fish Audio S2-Pro (Dual-AR)** with supporting **Gemini** prosody enhancement.

Designed for **0% Mac CPU and 0 MB RAM usage** via the official hosted Fish Audio Cloud API.

---

## ⚡ 1-Click Deployment to Vercel

### Step 1: Create a GitHub Repository
1. Go to [GitHub](https://github.com/new) and create a new repository called `fish-mic-studio`.
2. In your terminal inside this folder (`fish-mic-web`), run:
   ```bash
   cd "/Users/chinmayb/Downloads/Audio Generation/fish-mic-web"
   git init
   git add .
   git commit -m "feat: Fish Mic Studio ChatGPT frontend & cloud API proxy"
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/fish-mic-studio.git
   git push -u origin main
   ```

### Step 2: Import into Vercel
1. Go to [Vercel](https://vercel.com/new) and click **Import** next to your `fish-mic-studio` repository.
2. Under **Environment Variables**, you can optionally add:
   - `FISH_AUDIO_API_KEY`: Your API key from [fish.audio/app/api-keys](https://fish.audio/app/api-keys/)
   - `GEMINI_API_KEY`: Your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   *(Note: You can also enter both keys directly inside the web UI settings anytime!)*
3. Click **Deploy**. In ~20 seconds, your studio will be live at `https://your-project.vercel.app`!

---

## 🚀 Running Locally (Zero Heavy Models Loaded)

You can run the web interface locally on your Mac anytime:

```bash
cd "/Users/chinmayb/Downloads/Audio Generation/fish-mic-web"
npx serve public -l 3000
```
Then open `http://localhost:3000` in Safari or Chrome.

---

## ✨ Features
- **ChatGPT-Grade Minimal Aesthetic**: Dual Monochrome Themes (Light: Major White `#FFFFFF`, Minor Black `#09090B` / Dark: Major Black `#09090B`, Minor White `#FAFAFA`).
- **15–20 Min Masterclass Engine**: Intelligent sentence chunking, dynamic acoustic token budgeting, and seamless audio stitching via Web Audio API.
- **Gemini Polish (✦)**: Strips markdown formatting, adds natural breathing pauses, em-dashes, and emotion tags.
- **Voice Cloning Vault**: Supports both 1-click **Marketplace Reference IDs** (from `fish.audio/models`) and zero-shot reference audio uploads.
- **Acoustic Prompt Syntax Guide**: Cheatsheet for pauses, punctuation, whispers, and delivery tags.

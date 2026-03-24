<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/cb9ecfee-5b25-4483-b789-fa2be9ee4cec

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app with the integrated Socket.IO + Vite server:
   `npm run dev`
4. Open:
   `http://localhost:3000`

### Optional: front-end only mode

If you only need the Vite front-end (no meeting/signaling backend), run:

`npm run dev:vite`

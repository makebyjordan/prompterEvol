<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# PromptCraft AI

A powerful AI-driven prompt engineering tool that helps you create detailed, professional software development prompts using Google's Gemini AI.

View your app in AI Studio: https://ai.studio/apps/drive/1bRCLmB-0sF_xXSiNvCGusSZYpKuR8sxV

## Features

- 🚀 **AI-Powered Prompt Generation**: Generate comprehensive software development prompts
- 🖼️ **Image-Based Design Analysis**: Upload UI mockups to incorporate design elements
- 💬 **Interactive Refinement**: Iteratively refine your prompts through conversation
- 📚 **Prompt History**: Save and revisit your previous prompts
- 🌐 **Bilingual Support**: Available in English and Spanish
- 🔍 **Google Search Integration**: Grounded recommendations using real-time web data

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **AI**: Google Gemini API (@google/genai)
- **Styling**: TailwindCSS (CDN)

## Run Locally

**Prerequisites:**  Node.js (v18 or higher)

1. **Clone the repository** (if applicable)

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Copy `.env.example` to `.env.local`
   - Get your Gemini API key from [Google AI Studio](https://ai.google.dev/)
   - Add your key to `.env.local`:
     ```
     GEMINI_API_KEY=your_api_key_here
     ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to `http://localhost:3000`

## Usage

1. **Start a New Project**: Enter your software idea in the text area
2. **Optional**: Upload a UI design image to inspire the prompt
3. **Generate**: Click the "Generate" button to create your prompt
4. **Refine**: Use the chat interface to iteratively improve the prompt
5. **Copy & Use**: Copy the final prompt for your development needs
6. **History**: Access previous prompts from the history panel

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Preview Production Build

```bash
npm run preview
```

## Project Structure

```
promptcraft-ai/
├── components/          # React components
│   ├── ChatPanel.tsx   # Chat interface
│   ├── Header.tsx      # App header with language selector
│   ├── HistoryPanel.tsx # Prompt history sidebar
│   ├── Icons.tsx       # SVG icon components
│   ├── PromptDisplay.tsx # Generated prompt viewer
│   └── WelcomeScreen.tsx # Initial landing screen
├── services/
│   └── geminiService.ts # Google Gemini API integration
├── App.tsx             # Main application component
├── types.ts            # TypeScript type definitions
├── index.tsx           # Application entry point
├── index.html          # HTML template
├── index.css           # Global styles
└── vite.config.ts      # Vite configuration
```

## License

See license in AI Studio app details.

## Support

For issues or questions, visit the [AI Studio app page](https://ai.studio/apps/drive/1bRCLmB-0sF_xXSiNvCGusSZYpKuR8sxV).

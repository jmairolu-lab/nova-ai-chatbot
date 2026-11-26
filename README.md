# Nova AI

Nova AI is a responsive, friendly chat companion built with Next.js. Ask questions, explore ideas, and get streamed answers powered by Google Gemini. Chat history and your light/dark preference are saved in your browser.

## Features

- Gemini responses streamed token by token through a server-side API route
- Conversation context sent with every request
- Markdown support for links, tables, lists, quotations, and copyable code blocks
- Copyable assistant messages, response regeneration, and stop generation
- Saved conversations, new chat, and clear chat controls
- Responsive layout, dark/light theme, and four starter prompts
- Keyboard-friendly composer with auto-growing input, Enter to send, and Shift+Enter for a newline
- Friendly errors for missing configuration, rate limits, network problems, and empty responses

## Tech stack

- Next.js App Router and React (JavaScript)
- Tailwind CSS 4 and `@tailwindcss/typography`
- Google Gemini using `@google/genai`
- `react-markdown` and `remark-gfm`
- `lucide-react`

## Setup

1. Install Node.js 20.9 or newer.
2. Install project dependencies:

   ```bash
   npm install
   ```

3. Get an API key from [Google AI Studio](https://aistudio.google.com).
4. Open `.env.local` in the project root and set your key:

   ```env
   GEMINI_API_KEY=your_real_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   `.env.local` is ignored by Git. Never put the key in client-side code or commit it. `.env.example` documents the variables without containing a real key.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Visit [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes | — | Google AI Studio API key. Read only by the server route. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model name used for chat responses. |

Restart the development server after changing environment variables.

## Screenshots

The app is ready to preview at `http://localhost:3000`. To add screenshots for a submission, save the light and dark views under `public/screenshots/` and embed them in this section.

## Verify the requirements

1. Run `npm run build` to confirm the production build.
2. Run `node test-gemini.mjs` to check the configured model directly. Use `node test-gemini.mjs --list-models` to list available text-generation models.
3. Run `npm run dev`, add a valid API key, then send a question and confirm that the answer streams into the conversation.
4. Ask a follow-up that refers to your first message to check conversation context.
5. Click each welcome card; try Markdown/code output and use the copy controls.
6. Switch themes, reload, and confirm the choice remains. Reload again to confirm saved chats remain in the sidebar.
7. Test **New chat**, **Clear current chat**, **Regenerate**, and **Stop generating**.
8. With no valid key in `.env.local`, send a message and confirm the friendly configuration error and retry control appear. Restore a valid key and use **Retry**.
9. Test the composer with Enter, Shift+Enter, whitespace-only input, and a narrow/mobile viewport.

## Push to a new GitHub repository

Create an empty repository on GitHub, then run these commands from the project root. Replace the URL with your own repository URL:

```bash
git init
git add .
git commit -m "Build Nova AI chat app"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPOSITORY>.git
git push -u origin main
```

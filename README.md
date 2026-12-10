# Ultron AI

Ultron AI is a browser-based assistant for text chat, image understanding, and AI image generation. It is built with React and Vite and uses the Prexzy AI APIs.

## Features

- **Text chat** — AskGPT5 is tried first, with Gemini as a fallback.
- **Image understanding** — Upload an image and ask a question about it. Mistral is tried first, with AskGPT5 as a fallback.
- **Image generation** — Describe an image to generate. ToonMe is tried first, with ChatPro Image as a fallback.
- **Image previews** — Review an uploaded image before sending it.
- **Responsive loading and error states** — See when a request is running and when both providers fail.
- **Conversation reset** — Click the Ultron AI logo to return to the start screen.

Large images are resized to a maximum dimension of 1024 pixels and compressed before image analysis.

## Requirements

- Node.js and npm
- A modern browser
- Internet access to reach the Prexzy AI APIs

## Run locally

```bash
npm install
npm run dev
```

Vite prints a local development URL in the terminal.

## Production build

```bash
npm run build
npm run preview
```

The production files are written to `dist/`.

## AI APIs

The browser calls these endpoints directly:

| Feature | Primary API | Fallback API |
| --- | --- | --- |
| Text chat | AskGPT5 | Gemini |
| Image understanding | Mistral Large | AskGPT5 |
| Image generation | ToonMe | ChatPro Image |

Requests and responses depend on the availability and response time of these third-party APIs. Image analysis sends the uploaded image to the selected API. Do not upload sensitive images or enter confidential information.

## Deployment

**Vercel is the recommended host** for this Vite application. Import the GitHub repository into Vercel and use:

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

The application currently needs no frontend environment variables. Vercel will rebuild the site when new commits are pushed to the connected GitHub branch.

GitHub Pages is another static hosting option, but deploying a Vite project from a repository subpath requires configuring Vite's `base` path and a GitHub Actions workflow.

## Project structure

```text
src/
  context/UserContext.jsx  Shared application state
  pages/Home.jsx           Input, upload controls, and request flow
  pages/Chat.jsx           Conversation and loading/error display
  services/ai.js           API requests, response parsing, and fallbacks
```


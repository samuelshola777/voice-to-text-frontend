# VoxNote Frontend

Complete Next.js frontend for the VoxNote voice transcription application.

## Pages

1. `/` — Landing page
2. `/register` — Create an account
3. `/login` — Log in
4. `/notes` — Search and view saved notes
5. `/notes/new` — Record or upload audio
6. `/notes/[id]` — Play, read, edit and delete a note
7. `/about` — About and usage instructions

## Included features

- Responsive desktop and mobile design
- Registration using username, email and password
- JWT session persistence
- Protected application routes
- Browser microphone recording with pause and stop controls
- Live browser speech recognition with final and interim transcript display
- Editable manual transcript fallback when speech recognition is unavailable
- Audio file upload and validation
- Audio preview before saving
- Two-step managed upload flow: audio upload first, then note creation with the returned file ID and browser transcript
- Searchable note dashboard
- Audio playback and editable transcripts
- Delete confirmation dialog
- Loading, empty, success and error states
- Accessible labels, keyboard focus and reduced-motion support

## Requirements

- Node.js 20.9 or newer
- npm
- Running VoxNote Spring Boot backend

## Configuration

Create `.env.local` in the project root:

```text
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_SPEECH_RECOGNITION_LANG=en-US
```

For production, replace the value with your deployed backend URL, including `/api/v1`.

The backend must allow the frontend origin through its `ALLOWED_ORIGINS` environment variable.

## Start locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validate and build

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Backend endpoints used

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Check backend health |
| `GET` | `/system/keep-alive` | Check backend availability |
| `POST` | `/auth/register` | Register |
| `POST` | `/auth/login` | Login |
| `GET` | `/notes?page=0&size=50` | List notes |
| `POST` | `/files/upload` | Upload audio and receive its managed file ID and URL |
| `DELETE` | `/files/{id}` | Remove an unused upload |
| `POST` | `/notes` | Save the uploaded file ID with the browser transcript |
| `GET` | `/notes/{id}` | Read a note |
| `PATCH` | `/notes/{id}` | Edit a note |
| `DELETE` | `/notes/{id}` | Delete a note |

## Important browser behavior

Microphone recording requires user permission. Production microphone access requires HTTPS. `localhost` is allowed during local development. Permission is requested only after the user presses Record.

Live transcription uses `window.SpeechRecognition` or `window.webkitSpeechRecognition`. Browser support varies, and some browser implementations may use the browser vendor's own network speech service. When recognition is unavailable or fails, audio recording remains available and the transcript can be entered manually. Uploaded audio is never passed into SpeechRecognition.

`NEXT_PUBLIC_SPEECH_RECOGNITION_LANG` sets the initial language and defaults to `en-US`. The user can change the language on the recording screen before starting.

Authentication uses the JWT issued by the existing backend and stores it in browser local storage. For a later higher-security version, add refresh tokens and HTTP-only cookie authentication to the backend.

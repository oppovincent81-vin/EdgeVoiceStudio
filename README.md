# EdgeVoice Studio

A production-ready Android Text-to-Speech app built with Expo SDK 53+ and React Native.

## Features

- 🎙️ **60+ Neural Voices** — Microsoft Edge TTS voices across 20+ languages and locales
- ⚡ **Fast Generation** — Direct streaming from the Edge TTS API
- 🎵 **Full-Featured Player** — Play, pause, stop, seek, speed control
- 📚 **Audio Library** — Persistent history with search, sort, and favorites
- 🌙 **Dark Theme** — Beautiful material dark UI with gradient accents
- 📤 **Export & Share** — Share MP3 files directly from the app
- ✏️ **Rename & Organize** — Label your generations for easy discovery
- ⚙️ **Configurable Defaults** — Set your preferred voice, speed, and pitch

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- Android device or emulator

### Installation

```bash
cd EdgeVoiceStudio
npm install
npx expo start
```

Then scan the QR code with **Expo Go** on Android, or press `a` to open in an emulator.

## Project Structure

```
EdgeVoiceStudio/
├── app/                    # Expo Router pages
│   ├── _layout.js          # Tab navigation root
│   ├── index.js            # Home / Generate tab
│   ├── history.js          # Library tab
│   ├── settings.js         # Settings tab
│   └── player.js           # Audio player (modal route)
│
├── src/
│   ├── screens/            # Full screen components
│   ├── components/         # Reusable UI components
│   ├── services/           # API layer (ttsService.js)
│   ├── hooks/              # Custom React hooks
│   ├── data/               # Voice list (voices.js)
│   ├── storage/            # AsyncStorage helpers
│   ├── utils/              # Utility functions
│   ├── theme/              # Colors, typography, spacing
│   └── constants/          # App constants
│
└── assets/                 # Icons and splash screen
```

## API

Uses the free [edge-tts-api](https://edge-tts-api.onrender.com) endpoint:

```
POST https://edge-tts-api.onrender.com/api/tts
{
  "text": "Hello world",
  "voice": "en-US-JennyNeural",
  "rate": "+0%",
  "pitch": "+0Hz"
}
```

## Tech Stack

| Library | Purpose |
|---|---|
| Expo SDK 53 | App framework |
| Expo Router | File-based navigation |
| expo-av | Audio playback |
| expo-file-system | Local file storage |
| expo-sharing | Share MP3 files |
| expo-linear-gradient | Gradient UI |
| @react-native-async-storage | Persist history & settings |
| @react-native-community/slider | Seek bar |
| react-native-paper | Material Design components |
| axios | HTTP client with retry |

## License

MIT

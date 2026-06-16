export const TTS_API_URL = 'https://edge-tts-api.onrender.com/api/tts';

export const AUDIO_DIR = 'audio/';

export const STORAGE_KEYS = {
  HISTORY: 'evs_history',
  SETTINGS: 'evs_settings',
  FAVORITES: 'evs_favorites',
};

export const DEFAULT_SETTINGS = {
  defaultVoice: 'en-US-JennyNeural',
  defaultRate: 1.0,
  defaultPitch: 1.0,
  darkMode: true,
};

export const RATE_OPTIONS = [
  { label: '0.5×', value: 0.5 },
  { label: '0.75×', value: 0.75 },
  { label: '1×', value: 1.0 },
  { label: '1.25×', value: 1.25 },
  { label: '1.5×', value: 1.5 },
  { label: '1.75×', value: 1.75 },
  { label: '2×', value: 2.0 },
];

export const PITCH_OPTIONS = [
  { label: 'Low', value: 0.8 },
  { label: 'Normal', value: 1.0 },
  { label: 'High', value: 1.2 },
];

export const MAX_CHAR_COUNT = 5000;

export const SORT_OPTIONS = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
  NAME: 'name',
  DURATION: 'duration',
};

import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import { TTS_API_URL } from '../constants';
import { ensureAudioDir, buildTTSFilename, rateToApiFormat, pitchToApiFormat } from '../utils';

const axiosInstance = axios.create({
  baseURL: 'https://edge-tts-api.onrender.com',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json, audio/mpeg, */*',
  },
});

// Retry interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config || config.__retryCount >= 3) return Promise.reject(error);
    config.__retryCount = (config.__retryCount || 0) + 1;
    const delay = 1000 * config.__retryCount;
    await new Promise((r) => setTimeout(r, delay));
    return axiosInstance(config);
  }
);

/**
 * generateSpeech – calls the Edge TTS API and returns the audio URL or blob
 */
export const generateSpeech = async ({ text, voice, rate = 1.0, pitch = 1.0 }) => {
  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty');
  }

  const payload = {
    text: text.trim(),
    voice: voice || 'en-US-JennyNeural',
    rate: rateToApiFormat(rate),
    pitch: pitchToApiFormat(pitch),
  };

  try {
    const response = await axiosInstance.post('/api/tts', payload, {
      responseType: 'json',
    });

    // API may return a URL or base64 audio
    if (response.data && response.data.audio_url) {
      return { type: 'url', value: response.data.audio_url };
    }
    if (response.data && response.data.audio) {
      return { type: 'base64', value: response.data.audio };
    }
    if (response.headers['content-type']?.includes('audio')) {
      return { type: 'binary', value: response.data };
    }

    throw new Error('Unexpected API response format');
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. Please check your connection.');
    }
    if (!error.response) {
      throw new Error('Network error. Please check your internet connection.');
    }
    if (error.response.status === 429) {
      throw new Error('Too many requests. Please wait a moment and try again.');
    }
    if (error.response.status >= 500) {
      throw new Error('The TTS service is temporarily unavailable. Please try again later.');
    }
    throw new Error(error.response?.data?.message || error.message || 'Failed to generate speech');
  }
};

/**
 * downloadAudio – downloads MP3 from URL and saves to local filesystem
 */
export const downloadAudio = async ({ text, voice, rate = 1.0, pitch = 1.0 }) => {
  await ensureAudioDir();

  const filename = buildTTSFilename(text, voice);
  const dir = await ensureAudioDir();
  const localUri = dir + filename;

  const payload = {
    text: text.trim(),
    voice: voice || 'en-US-JennyNeural',
    rate: rateToApiFormat(rate),
    pitch: pitchToApiFormat(pitch),
  };

  try {
    // Try downloading directly via FileSystem (handles streaming better)
    const downloadResult = await FileSystem.downloadAsync(
      `${TTS_API_URL}?text=${encodeURIComponent(payload.text)}&voice=${encodeURIComponent(payload.voice)}&rate=${encodeURIComponent(payload.rate)}&pitch=${encodeURIComponent(payload.pitch)}`,
      localUri,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (downloadResult.status !== 200) {
      // Fallback: POST request
      return await downloadAudioPost({ payload, localUri, filename });
    }

    const fileInfo = await FileSystem.getInfoAsync(localUri, { size: true });

    return {
      uri: localUri,
      filename,
      size: fileInfo.size || 0,
    };
  } catch (err) {
    // Fallback to POST
    try {
      return await downloadAudioPost({ payload, localUri, filename });
    } catch (postErr) {
      throw new Error('Failed to download audio: ' + (postErr.message || err.message));
    }
  }
};

const downloadAudioPost = async ({ payload, localUri, filename }) => {
  const response = await axiosInstance.post('/api/tts', payload, {
    responseType: 'arraybuffer',
    timeout: 60000,
  });

  // Convert ArrayBuffer to base64 and write
  const bytes = new Uint8Array(response.data);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);

  await FileSystem.writeAsStringAsync(localUri, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const fileInfo = await FileSystem.getInfoAsync(localUri, { size: true });

  return {
    uri: localUri,
    filename,
    size: fileInfo.size || 0,
  };
};

export default { generateSpeech, downloadAudio };

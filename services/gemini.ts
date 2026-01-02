
import { GoogleGenAI, LiveServerMessage, Modality, Blob, GenerateContentResponse } from "@google/genai";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Initialize GoogleGenAI with the API key directly from environment variables.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async getChatResponse(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
    try {
      const chat = this.ai.chats.create({
        model: 'gemini-3-pro-preview',
        config: {
          systemInstruction: "You are LifeFlow AI, a world-class productivity coach and life organizer. Your goal is to help users manage their time, build habits, and reach their full potential. Be encouraging, concise, and highly practical. You have access to a variety of productivity tools in the app like Pomodoro, Habit Trackers, and Bullet Journaling features.",
        },
      });
      
      const response = await chat.sendMessage({ message });
      // Access the .text property directly instead of calling it as a method.
      return response.text;
    } catch (error) {
      console.error("Gemini Chat Error:", error);
      return "I'm having trouble connecting to my productivity brain. Please try again later!";
    }
  }

  async analyzeDay(tasks: any[], habits: any[]) {
    try {
      const prompt = `Analyze my daily productivity. Tasks: ${JSON.stringify(tasks)}. Habits: ${JSON.stringify(habits)}. Give me a 2-sentence feedback and one actionable tip for tomorrow.`;
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      // Access the .text property directly.
      return response.text;
    } catch (error) {
      return "Keep pushing forward! Every small step counts towards your big goals.";
    }
  }

  async connectLive(callbacks: {
    onopen: () => void;
    onmessage: (message: LiveServerMessage) => void;
    onerror: (e: any) => void;
    onclose: (e: any) => void;
  }) {
    return this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: 'You are LifeFlow Voice Assistant. You help users plan their day verbally. Be friendly, energetic, and concise.',
      },
    });
  }
}

// Audio Utils for Live API
// Implementation of decode following the SDK documentation guidelines
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Implementation of encode following the SDK documentation guidelines
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Implementation of decodeAudioData for raw PCM data following the SDK documentation guidelines
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Implementation of PCM blob creation following the SDK documentation guidelines
export function createPcmBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

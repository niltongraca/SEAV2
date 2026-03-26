
import { GoogleGenAI, Type, Modality } from "@google/genai";

// Always use process.env.API_KEY directly when initializing the @google/genai client instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// Decoding helpers
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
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

export const geminiService = {
  // Complex reasoning for Math, Physics or Thesis using Thinking Config
  async solveWithThinking(prompt: string, systemInstruction: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    return response;
  },

  // Optimized Academic Generation with Grounding and Thinking for strict page counts
  async generateAcademicProject(prompt: string, systemInstruction: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 16000 } // Usar raciocínio para planejar a extensão do texto
      }
    });
    return response;
  },

  // Formula explanation service with structured JSON output
  async explainFormulas(formulas: string[]) {
    const ai = getAI();
    const prompt = `Dada a lista de fórmulas LaTeX a seguir extraídas de um trabalho acadêmico, forneça uma explicação detalhada para cada uma. 
    Para cada fórmula, inclua: 
    1. Nome da fórmula ou lei associada.
    2. Significado de cada variável.
    3. Aplicação prática no contexto do tema.
    
    Fórmulas:
    ${formulas.map((f, i) => `${i + 1}. ${f}`).join('\n')}
    
    Responda em formato JSON (Array de objetos) seguindo este esquema:
    { "formulas": [ { "latex": "...", "name": "...", "explanation": "...", "variables": "...", "application": "..." } ] }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formulas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  latex: { type: Type.STRING },
                  name: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  variables: { type: Type.STRING },
                  application: { type: Type.STRING }
                },
                required: ["latex", "name", "explanation", "variables", "application"]
              }
            }
          }
        }
      }
    });

    try {
      // Accessing the .text property directly (not a method)
      return JSON.parse(response.text || '{"formulas": []}');
    } catch (e) {
      console.error("Failed to parse formulas explanation", e);
      return { formulas: [] };
    }
  },

  // Fast responses for generic help using flash model
  async fastResponse(prompt: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    return response.text;
  },

  // Image analysis for Scanner/PhotoMath with multi-part content
  async analyzeImage(prompt: string, base64Image: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  },

  // TTS Generation using specialized TTS model
  async textToSpeech(text: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  }
};

import { GoogleGenerativeAI } from "@google/generative-ai";
import { SarvamAIClient } from "sarvamai";
import * as fs from "fs";

export type LLMProviderType = "gemini" | "sarvam" | "openai" | "claude" | "ollama";

export interface AIResponse {
  content: string;
  success: boolean;
  error?: string;
}

export interface ChatMessage {
  role: "user" | "model" | "system" | "assistant";
  content: string;
}

export interface TTSResponse {
  audioBase64: string;
  success: boolean;
  error?: string;
}

export interface STTResponse {
  transcript: string;
  success: boolean;
  error?: string;
}

export interface DocIntelResponse {
  result: any;
  success: boolean;
  error?: string;
}

export class LLMProviderService {
  private geminiAI: GoogleGenerativeAI;
  private sarvamClient: SarvamAIClient;

  constructor() {
    this.geminiAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
    this.sarvamClient = new SarvamAIClient({
      apiSubscriptionKey: process.env.SARVAM_API_KEY || "",
    });
  }

  // ── Chat Completions (Sarvam primary, Gemini fallback) ─────────────────────
  async generateChatCompletion(
    messages: ChatMessage[],
    provider: LLMProviderType = process.env.SARVAM_API_KEY ? "sarvam" : "gemini",
    temperature: number = 0.7
  ): Promise<AIResponse> {
    try {
      if (provider === "sarvam") return await this.callSarvamChat(messages, temperature);
      if (provider === "gemini") return await this.callGemini(messages, temperature);
      throw new Error(`Unsupported provider: ${provider}`);
    } catch (error: any) {
      console.error(`LLMProvider (${provider}) error:`, error);
      if (provider === "sarvam" && process.env.GEMINI_API_KEY) {
        console.log("Falling back to Gemini...");
        return await this.callGemini(messages, temperature);
      }
      return { content: "", success: false, error: error.message };
    }
  }

  // ── Sarvam Chat ────────────────────────────────────────────────────────────
  private async callSarvamChat(messages: ChatMessage[], temperature: number): Promise<AIResponse> {
    const formatted = messages.map((m) => ({
      role: (m.role === "model" ? "assistant" : m.role) as "user" | "assistant" | "system",
      content: m.content,
    }));

    const response = await this.sarvamClient.chat.completions({
      model: "sarvam-105b-conversations",
      messages: formatted,
      temperature,
      top_p: 1,
      max_tokens: 2000,
    });

    const content = (response as any).choices?.[0]?.message?.content ?? "";
    return { content, success: true };
  }

  // ── Gemini Chat ────────────────────────────────────────────────────────────
  private async callGemini(messages: ChatMessage[], temperature: number): Promise<AIResponse> {
    const model = this.geminiAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { temperature },
    });

    let systemPrompt = "";
    const history = messages
      .filter((m) => {
        if (m.role === "system") { systemPrompt += m.content + "\n"; return false; }
        return true;
      })
      .map((m) => ({
        role: m.role === "model" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    if (systemPrompt && history.length > 0) {
      history[0].parts[0].text = `System Instructions:\n${systemPrompt}\n\nUser Message:\n${history[0].parts[0].text}`;
    }

    const lastMessage = history.pop();
    if (!lastMessage) return { content: "", success: false, error: "No messages to send." };

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage.parts[0].text);
    return { content: result.response.text(), success: true };
  }

  // ── Text to Speech (Sarvam bulbul:v3) ─────────────────────────────────────
  async textToSpeech(
    text: string,
    languageCode: string = "en-IN",
    speaker: string = "arvind"
  ): Promise<TTSResponse> {
    try {
      const response = await this.sarvamClient.textToSpeech.convert({
        model: "bulbul:v3",
        text,
        language_code: languageCode as any,
        speaker: speaker as any,
      });
      const audioBase64 = (response as any).audios?.[0] ?? "";
      return { audioBase64, success: true };
    } catch (error: any) {
      console.error("Sarvam TTS error:", error);
      return { audioBase64: "", success: false, error: error.message };
    }
  }

  // ── Speech to Text (Sarvam saaras:v3) ─────────────────────────────────────
  async speechToText(audioFilePath: string): Promise<STTResponse> {
    try {
      const fileStream = fs.createReadStream(audioFilePath);
      const response = await this.sarvamClient.speechToText.transcribe({
        file: fileStream as any,
        model: "saaras:v3",
        mode: "transcribe" as any,
      });
      const transcript = (response as any).transcript ?? "";
      return { transcript, success: true };
    } catch (error: any) {
      console.error("Sarvam STT error:", error);
      return { transcript: "", success: false, error: error.message };
    }
  }

  // ── Doc Intelligence (Sarvam) ──────────────────────────────────────────────
  async extractDocumentFields(
    filePath: string,
    schema: Record<string, any>,
    language: string = "en-IN"
  ): Promise<DocIntelResponse> {
    try {
      const fileStream = fs.createReadStream(filePath);
      const docAi = (this.sarvamClient as any).docAi;
      const job = await docAi.extract({
        file: [["document.pdf", fileStream, "application/pdf"]],
        schema: JSON.stringify(schema),
        language,
        output_format: "json",
      });

      const TERMINAL = new Set(["completed", "partially_completed", "failed", "rejected"]);
      let status: any;
      for (let i = 0; i < 30; i++) {
        status = await docAi.getStatus({ job_id: job.job_id });
        if (TERMINAL.has(status.status?.toLowerCase())) break;
        await new Promise((r) => setTimeout(r, 5000));
      }

      if (status?.status?.toLowerCase() === "failed") {
        return { result: null, success: false, error: "Doc extraction failed" };
      }

      const results = await docAi.getResults({ job_id: job.job_id });
      return { result: results.result, success: true };
    } catch (error: any) {
      console.error("Sarvam Doc Intelligence error:", error);
      return { result: null, success: false, error: error.message };
    }
  }
}

export const llmProvider = new LLMProviderService();

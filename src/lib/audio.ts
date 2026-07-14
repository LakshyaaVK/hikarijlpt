"use client";

export const playCorrectSound = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    
    // Create oscillator for a pleasant "ding"
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.1); // C6
    
    // Fade out quickly
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {
    console.error("Audio API not supported", e);
  }
};

export const playWrongSound = () => {
  if (typeof window === "undefined") return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    
    // Create oscillator for a flat "buzz"
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.2);
    
    // Fade out quickly
    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) {
    console.error("Audio API not supported", e);
  }
};

/**
 * Play Japanese text-to-speech audio via TTS API proxy with Web Speech API fallback.
 * Shared utility used by flashcards, quizzes, and review sessions.
 */
export const playJapaneseAudio = (text: string) => {
  if (typeof window === "undefined") return;
  const cleanText = text.trim();
  if (!cleanText) return;

  const audioUrl = `/api/tts?text=${encodeURIComponent(cleanText)}`;
  const audio = new Audio(audioUrl);
  audio.play().catch((err) => {
    console.warn("TTS proxy failed, falling back to Web Speech API:", err);
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ja-JP";
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  });
};

/**
 * Get the best pronunciation text for a review/flashcard item.
 * For kanji: uses the first kunyomi or onyomi reading.
 * For vocab/kana: uses the front text directly.
 */
export const getBestReading = (item: {
  front?: string;
  primaryText?: string;
  contentType?: string;
  onyomi?: string | null;
  kunyomi?: string | null;
}): string => {
  const isKanji = item.contentType === "KANJI" || !!item.onyomi || !!item.kunyomi;

  if (isKanji) {
    if (item.kunyomi) {
      const firstKun = item.kunyomi.split(/[、,]/)[0].trim().replace(/[\.\-]/g, "").replace(/~|-/g, "");
      if (firstKun) return firstKun;
    }
    if (item.onyomi) {
      const firstOn = item.onyomi.split(/[、,]/)[0].trim().replace(/[\.\-]/g, "").replace(/~|-/g, "");
      if (firstOn) return firstOn;
    }
  }

  return item.front || item.primaryText || "";
};
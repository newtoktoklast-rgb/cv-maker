"use client";

const KEY_STORAGE = "cv_studio_groq_api_key";
const LEGACY_KEY_STORAGE = "cv_studio_gemini_api_key";

export function getStoredApiKey(): string {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem(KEY_STORAGE) ||
    localStorage.getItem(LEGACY_KEY_STORAGE) ||
    ""
  );
}

export function setStoredApiKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(KEY_STORAGE);
    localStorage.removeItem(LEGACY_KEY_STORAGE);
  }
}

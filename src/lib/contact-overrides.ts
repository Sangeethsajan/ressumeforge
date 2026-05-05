/**
 * Contact overrides stored in localStorage.
 * These values override the parsed resume's contact fields
 * when rendering HTML templates.
 */

export interface ContactLink {
  text: string;
  url: string;
}

export interface ContactOverrides {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  links: ContactLink[];
}

const STORAGE_KEY = "resumeforge-contact-overrides";

export function getContactOverrides(): ContactOverrides {
  if (typeof window === "undefined") {
    return { full_name: "", email: "", phone: "", location: "", links: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { full_name: "", email: "", phone: "", location: "", links: [] };
}

export function saveContactOverrides(overrides: ContactOverrides): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
}

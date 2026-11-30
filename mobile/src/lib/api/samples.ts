import type { ImageSource } from "expo-image";
import { getConnection } from "./connection";
import { isPracticeMode } from "./practice";
import type { Sample, SampleLink } from "./types";

/** Sample documents bundled with the app so "Use a sample" works in demo mode. */
const BUNDLED: Record<string, ImageSource | number> = {
  "medical-invoice": require("@/assets/samples/medical-invoice.jpg"),
  "pharmacy-receipt": require("@/assets/samples/pharmacy-receipt.jpg"),
  "tuition-invoice": require("@/assets/samples/tuition-invoice.jpg"),
  "rent-receipt": require("@/assets/samples/rent-receipt.jpg"),
  "coffee-receipt": require("@/assets/samples/coffee-receipt.jpg"),
  "old-invoice": require("@/assets/samples/old-invoice.jpg"),
  "tampered-invoice": require("@/assets/samples/tampered-invoice.jpg"),
};

export const DEMO_SAMPLES: Sample[] = [
  { key: "medical-invoice", label: "Hospital invoice", category: "health", expect: "Should auto-approve from a Health vault" },
  { key: "pharmacy-receipt", label: "Pharmacy receipt", category: "health", expect: "Should auto-approve from a Health vault" },
  { key: "tuition-invoice", label: "Tuition invoice", category: "education", expect: "Education vault, dependant's name" },
  { key: "rent-receipt", label: "Rent receipt", category: "housing", expect: "Should pass for a Housing vault" },
  { key: "coffee-receipt", label: "Coffee shop receipt", category: "other", expect: "Purpose mismatch, should be declined" },
  { key: "old-invoice", label: "Ten-month-old invoice", category: "health", expect: "Older than the vault accepts, goes to a person" },
  { key: "tampered-invoice", label: "Edited hospital invoice", category: "health", expect: "Total was altered, tamper checks fire" },
];

/**
 * The live server's signed link for sample bills (GET /samples), kept with the server it came from. A sample's
 * image and its upload are fetched by URL, which carries no sign-in token, so without the link the server prints
 * its default sample patient in US dollars; with it, the signed-in person's name and currency.
 */
let link: (SampleLink & { baseUrl: string }) | null = null;

/** Keeps the newest link from a sample list (none clears it: signed out, or Practice). */
export function rememberSampleLink(baseUrl: string, next: SampleLink | undefined): void {
  link = next ? { ...next, baseUrl } : null;
}

/** The live server's URL for a sample, signed for the current person while a link for this server is valid. */
export function sampleUrl(key: string, now = Date.now()): string {
  const { baseUrl } = getConnection();
  const url = `${baseUrl}/api/v1/samples/${key}`;
  return link && link.baseUrl === baseUrl && link.expiresAt > now ? `${url}?t=${encodeURIComponent(link.token)}` : url;
}

/** Image to show for a sample: the live server's render when connected, otherwise the bundled copy. */
export function sampleSource(key: string): ImageSource | number {
  if (!isPracticeMode()) return { uri: sampleUrl(key) };
  return BUNDLED[key] ?? BUNDLED["medical-invoice"];
}

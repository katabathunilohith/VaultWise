import { handle, json } from "@/lib/api";
import { SAMPLES } from "@/lib/samples";
import { optionalUser } from "@/lib/auth/session"; // identity
import { makeSampleLink } from "@/lib/sample-links";

export const GET = handle(async () => {
  const samples = Object.entries(SAMPLES).map(([key, s]) => ({ key, ...s }));
  // A signed-in wallet also gets a short-lived link token: sample images fetched by URL (the phone's thumbnails
  // and uploads carry no sign-in token) then print its name and currency (lib/sample-links.ts).
  const user = await optionalUser(); // identity
  let link: ReturnType<typeof makeSampleLink> | undefined;
  if (user) {
    try {
      link = makeSampleLink(user.id);
    } catch {
      // No IDENTITY_SECRET on a server that needs one: the list still works, with the default sample patient.
      link = undefined;
    }
  }
  return json({ samples, ...(link ? { link } : {}) });
});

import { handle } from "@/lib/api";
import { HttpError } from "@/lib/users";
import { renderSample, SAMPLES } from "@/lib/samples";
import { optionalUser } from "@/lib/auth/session"; // identity
import { sampleLinkUser } from "@/lib/sample-links";

type Ctx = { params: Promise<{ key: string }> };

export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { key } = await ctx.params;
  if (!SAMPLES[key]) throw new HttpError(404, "Unknown sample");
  // A signed link from GET /samples names the wallet when the request carries no sign-in token (the phone's
  // image and upload requests). A bad or expired link is refused rather than drawn for the wrong person.
  const token = new URL(req.url).searchParams.get("t");
  let user: { name: string; currency: string } | null;
  if (token) {
    user = sampleLinkUser(token);
    if (!user) throw new HttpError(403, "This sample link has expired. Open the sample bills again.", "sample_link_invalid");
  } else {
    // identity: the signed-in wallet's name if there is one (an <img> request may carry no token).
    user = (await optionalUser()) ?? { name: "Alex Morgan", currency: "USD" };
  }
  const buf = await renderSample(key, user);
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": "image/jpeg", "Content-Disposition": `inline; filename="${key}.jpg"`, "Cache-Control": "no-store" },
  });
});

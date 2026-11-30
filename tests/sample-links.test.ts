import { describe, expect, it } from "vitest";
import { GET as listSamples } from "@/app/api/v1/samples/route";
import { GET as getSample } from "@/app/api/v1/samples/[key]/route";
import { ensureIdentityTables } from "@/lib/auth/identities";
import { run } from "@/lib/db";
import { makeFindToken } from "@/lib/recovery/tokens";
import { makeSampleLink, readSampleLink, SAMPLE_LINK_TTL_MS, sampleLinkUser } from "@/lib/sample-links";
import { renderSample } from "@/lib/samples";
import { createUser } from "@/lib/users";

const ctx = (key: string) => ({ params: Promise.resolve({ key }) });
const bytes = async (res: Response) => Buffer.from(await res.arrayBuffer());
const sampleRequest = (key: string, token?: string) =>
  new Request(`http://localhost/api/v1/samples/${key}${token ? `?t=${encodeURIComponent(token)}` : ""}`);

describe("sample link tokens", () => {
  it("name their wallet until they expire", () => {
    const now = 1_800_000_000_000;
    const { token, expiresAt } = makeSampleLink("usr_abc", now);
    expect(expiresAt).toBe(now + SAMPLE_LINK_TTL_MS);
    expect(readSampleLink(token, now)).toBe("usr_abc");
    expect(readSampleLink(token, expiresAt - 1)).toBe("usr_abc");
    expect(readSampleLink(token, expiresAt)).toBeNull();
  });

  it("refuse a changed payload, a changed signature, junk, and a recovery token", () => {
    const { token } = makeSampleLink("usr_abc");
    const [payload, mac] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ s: "sample", u: "usr_other", e: Date.now() + 60_000 })).toString("base64url");
    expect(readSampleLink(`${forged}.${mac}`)).toBeNull();
    expect(readSampleLink(`${payload}.${mac.slice(0, -3)}abc`)).toBeNull();
    expect(readSampleLink(payload)).toBeNull();
    expect(readSampleLink(`${token}.extra`)).toBeNull();
    expect(readSampleLink("not a token")).toBeNull();
    // Signed for another purpose: a recovery find token can't stand in for a sample link.
    expect(readSampleLink(makeFindToken("usr_abc"))).toBeNull();
  });

  it("name only an open wallet", () => {
    const user = createUser({ name: "Open Wallet", country: "IN", pin: "482915" });
    const { token } = makeSampleLink(user.id);
    expect(sampleLinkUser(token)?.id).toBe(user.id);
    expect(sampleLinkUser(makeSampleLink("usr_missing").token)).toBeNull();
    ensureIdentityTables(); // adds users.closed_at on a database that hasn't used sign-in
    run("UPDATE users SET closed_at = ? WHERE id = ?", Date.now(), user.id);
    expect(sampleLinkUser(token)).toBeNull();
  });
});

describe("GET /samples and /samples/[key]", () => {
  it("give a signed-in wallet a link, and the link prints that wallet's name and currency", async () => {
    const signedIn = createUser({ name: "Aarav Mehta", country: "IN", pin: "482915" });
    const body = await (await listSamples()).json();
    expect(body.samples).toHaveLength(7);
    expect(body.link.expiresAt).toBeGreaterThan(Date.now());
    // Prototype mode: the oldest wallet is the signed-in one (this file's first user may be another test's).
    const linked = readSampleLink(body.link.token);
    expect(linked).toBeTruthy();

    // A link for a different wallet than the request's session draws that wallet's bill, byte for byte.
    const other = createUser({ name: "Priya Sharma", country: "US", pin: "482915" });
    const viaLink = await bytes(await getSample(sampleRequest("medical-invoice", makeSampleLink(other.id).token), ctx("medical-invoice")));
    expect(viaLink.equals(await renderSample("medical-invoice", other))).toBe(true);
    expect(viaLink.equals(await renderSample("medical-invoice", signedIn))).toBe(false);
  });

  it("refuse a bad or expired link with 403 rather than drawing the default patient", async () => {
    createUser({ name: "Someone", country: "IN", pin: "482915" });
    const bad = await getSample(sampleRequest("medical-invoice", "nope.nope"), ctx("medical-invoice"));
    expect(bad.status).toBe(403);
    expect((await bad.json()).code).toBe("sample_link_invalid");
    const expired = makeSampleLink("usr_whoever", Date.now() - SAMPLE_LINK_TTL_MS - 1).token;
    expect((await getSample(sampleRequest("medical-invoice", expired), ctx("medical-invoice"))).status).toBe(403);
  });

  it("still answer 404 for an unknown sample, link or not", async () => {
    expect((await getSample(sampleRequest("no-such-bill"), ctx("no-such-bill"))).status).toBe(404);
  });
});

import { rememberSampleLink, sampleSource, sampleUrl } from "../samples";

const SERVER = "https://vaultwise.online";
let mockBaseUrl = SERVER;
let mockPractice = false;

jest.mock("../connection", () => ({ getConnection: () => ({ baseUrl: mockBaseUrl }) }));
jest.mock("../practice", () => ({ isPracticeMode: () => mockPractice }));

describe("sample links", () => {
  const now = 1_800_000_000_000;

  beforeEach(() => {
    mockBaseUrl = SERVER;
    mockPractice = false;
    rememberSampleLink(SERVER, undefined);
  });

  it("uses the plain URL until the server has sent a link", () => {
    expect(sampleUrl("medical-invoice", now)).toBe(`${SERVER}/api/v1/samples/medical-invoice`);
  });

  it("signs the URL for the same server while the link is valid", () => {
    rememberSampleLink(SERVER, { token: "abc.def+/=", expiresAt: Math.max(now, Date.now()) + 60_000 });
    expect(sampleUrl("medical-invoice", now)).toBe(`${SERVER}/api/v1/samples/medical-invoice?t=${encodeURIComponent("abc.def+/=")}`);
    expect(sampleSource("tampered-invoice")).toEqual({ uri: expect.stringContaining("/api/v1/samples/tampered-invoice?t=") });
  });

  it("never sends the link to another server, and drops it once expired", () => {
    rememberSampleLink(SERVER, { token: "abc.def", expiresAt: now + 60_000 });
    expect(sampleUrl("medical-invoice", now + 60_000)).toBe(`${SERVER}/api/v1/samples/medical-invoice`);
    mockBaseUrl = "http://192.168.1.5:3000";
    expect(sampleUrl("medical-invoice", now)).toBe("http://192.168.1.5:3000/api/v1/samples/medical-invoice");
  });

  it("clears the link when a list comes without one (signed out)", () => {
    rememberSampleLink(SERVER, { token: "abc.def", expiresAt: now + 60_000 });
    rememberSampleLink(SERVER, undefined);
    expect(sampleUrl("medical-invoice", now)).toBe(`${SERVER}/api/v1/samples/medical-invoice`);
  });

  it("shows the bundled copy in Practice", () => {
    mockPractice = true;
    expect(sampleSource("medical-invoice")).not.toEqual(expect.objectContaining({ uri: expect.any(String) }));
  });
});

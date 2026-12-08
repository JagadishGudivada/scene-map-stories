import { afterEach, describe, expect, it, vi } from "vitest";

const dest = { name: "Edinburgh", slug: "edinburgh", lat: 55.9533, lng: -3.1883 };

async function load(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubEnv("VITE_BOOKING_AID", env.VITE_BOOKING_AID ?? "");
  vi.stubEnv("VITE_VIATOR_PID", env.VITE_VIATOR_PID ?? "");
  vi.stubEnv("VITE_GYG_PARTNER_ID", env.VITE_GYG_PARTNER_ID ?? "");
  return import("./affiliate");
}

afterEach(() => vi.unstubAllEnvs());

describe("trip affiliate links", () => {
  it("labels are sv_{title_slug}_{cluster_slug}_{surface}", async () => {
    const { buildLabel } = await load();
    expect(buildLabel("outlander-2014", "edinburgh", "hero")).toBe("sv_outlander-2014_edinburgh_hero");
  });

  it("Booking link carries place, coordinates, aid and label", async () => {
    const { buildBookingUrl } = await load({ VITE_BOOKING_AID: "1234567" });
    const u = new URL(buildBookingUrl(dest, "sv_outlander-2014_edinburgh_hero", { guests: 2 }));
    expect(u.origin + u.pathname).toBe("https://www.booking.com/searchresults.html");
    expect(u.searchParams.get("ss")).toBe("Edinburgh");
    expect(u.searchParams.get("latitude")).toBe("55.9533");
    expect(u.searchParams.get("longitude")).toBe("-3.1883");
    expect(u.searchParams.get("group_adults")).toBe("2");
    expect(u.searchParams.get("aid")).toBe("1234567");
    expect(u.searchParams.get("label")).toBe("sv_outlander-2014_edinburgh_hero");
  });

  it("Booking link only includes dates when both are set", async () => {
    const { buildBookingUrl } = await load();
    const none = new URL(buildBookingUrl(dest, "l", {}));
    expect(none.searchParams.has("checkin")).toBe(false);
    expect(none.searchParams.has("checkout")).toBe(false);
    expect(none.searchParams.has("group_adults")).toBe(false);
    expect(none.searchParams.has("aid")).toBe(false);
    const set = new URL(buildBookingUrl(dest, "l", { checkin: "2026-11-01", checkout: "2026-11-04" }));
    expect(set.searchParams.get("checkin")).toBe("2026-11-01");
    expect(set.searchParams.get("checkout")).toBe("2026-11-04");
  });

  it("flights fall back to Google Flights and never claim a commission", async () => {
    const { buildFlightsUrl } = await load();
    const r = buildFlightsUrl({ from: "LHR", to: "EDI", oneWay: false }, "l");
    expect(r.isAffiliate).toBe(false);
    expect(r.url.startsWith("https://www.google.com/travel/flights?q=")).toBe(true);
  });

  it("tour partners are hidden without their ID and shown with it", async () => {
    const off = await load();
    expect(off.buildViatorUrl(dest, "l")).toBeNull();
    expect(off.buildGygUrl(dest, "l")).toBeNull();
    const on = await load({ VITE_VIATOR_PID: "P1", VITE_GYG_PARTNER_ID: "G1" });
    expect(on.buildViatorUrl(dest, "lab")).toContain("pid=P1");
    expect(on.buildGygUrl(dest, "lab")).toContain("partner_id=G1");
  });
});

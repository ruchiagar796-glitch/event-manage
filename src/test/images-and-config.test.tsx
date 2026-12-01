import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { BUNDLED_IMAGES, FALLBACK_EVENT_IMAGE, resolveEventImage } from "@/lib/event-data";
import { validateEventImageFile } from "@/lib/event-images";
import { EventStoreProvider, useEventStore } from "@/lib/event-store";

describe("resolveEventImage", () => {
  it("maps legacy Lovable paths to bundled files", () => {
    expect(resolveEventImage("/__l5e/assets-v1/92524ff2/eventease-tech.png")).toBe(BUNDLED_IMAGES.tech);
    expect(resolveEventImage("/__l5e/assets-v1/x/eventease-hero.png")).toBe(BUNDLED_IMAGES.hero);
  });
  it("passes bundled and https URLs through and falls back otherwise", () => {
    expect(resolveEventImage("/images/eventease-music.svg")).toBe("/images/eventease-music.svg");
    expect(resolveEventImage("https://x.supabase.co/storage/v1/object/public/event-images/u/a.png")).toContain("event-images");
    expect(resolveEventImage("")).toBe(FALLBACK_EVENT_IMAGE);
    expect(resolveEventImage("/__l5e/unknown.png")).toBe(FALLBACK_EVENT_IMAGE);
    expect(resolveEventImage("javascript:alert(1)")).toBe(FALLBACK_EVENT_IMAGE);
  });
});

describe("validateEventImageFile", () => {
  it("accepts small jpg/png/webp and rejects others", () => {
    expect(validateEventImageFile(new File(["x"], "a.png", { type: "image/png" }))).toBeNull();
    expect(validateEventImageFile(new File(["x"], "a.gif", { type: "image/gif" }))).not.toBeNull();
    expect(validateEventImageFile(new File([new ArrayBuffer(6 * 1024 * 1024)], "a.png", { type: "image/png" }))).not.toBeNull();
  });
});

function Probe() {
  const { eventError, authLoading, eventsLoading, currentUser } = useEventStore();
  return <p data-testid="probe">{String(authLoading)}|{String(eventsLoading)}|{currentUser ? "user" : "anon"}|{eventError ?? "no-error"}</p>;
}

describe("EventStoreProvider without Supabase configuration", () => {
  it("does not crash the app and reports a clear message", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "");
    render(<EventStoreProvider><Probe /></EventStoreProvider>);
    await waitFor(() => expect(screen.getByTestId("probe").textContent).toContain("not configured"));
    expect(screen.getByTestId("probe").textContent).toContain("false|false|anon");
    vi.unstubAllEnvs();
  });
});

describe("/explore search params", () => {
  it("ignores invalid values instead of throwing", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/explore", { price: "bogus", sort: "nope", q: "jazz" });
    expect(matches.at(-1)?.routeId).toBe("/explore");
    expect((matches.at(-1) as { searchError?: unknown }).searchError).toBeUndefined();
    expect(matches.at(-1)?.search).toEqual({ q: "jazz" });
  });
});

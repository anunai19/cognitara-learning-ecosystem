import { afterEach, describe, expect, it, vi } from "vitest";
import { api, resetCsrf } from "@/lib/cognitara/api";

const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status });

describe("COGNITARA API client", () => {
  afterEach(() => { vi.restoreAllMocks(); resetCsrf(); });

  it("fetches a CSRF token and sends it with credentials on POST", async () => {
    const f = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(json({ csrf_token: "tok" }))
      .mockResolvedValueOnce(json({ student: "Ana", saved: true }));
    await api.onboard("Ana");
    const [, init] = f.mock.calls[1] ?? [];
    expect((init?.headers as Record<string, string>)["X-CSRF-Token"]).toBe("tok");
    expect(init?.credentials).toBe("include");
    expect(init?.body).toBe(JSON.stringify({ student: "Ana" }));
  });

  it("reports an unreachable backend instead of returning data", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fail"));
    await expect(api.topics()).rejects.toMatchObject({ status: 0 });
  });

  it("surfaces a duplicate submission (409) as an error", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(json({ csrf_token: "t" }))
      .mockResolvedValueOnce(json({ error: "Duplicate submission" }, 409));
    await expect(api.submit("A", "diagnostic", "recursion", [])).rejects.toMatchObject({ status: 409 });
  });
});

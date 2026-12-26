import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpClient, HttpError } from "./index.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createHttpClient", () => {
  it("sends a GET request with the base URL and headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response('{"name":"Home"}', {
        headers: { "Content-Type": "application/json" }
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = createHttpClient({
      baseURL: "https://example.com/api/",
      headers: { "X-App": "veyro" }
    });

    expect(await client.get("/pages")).toEqual({ name: "Home" });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("https://example.com/api/pages");
    expect(options.method).toBe("GET");
    expect(options.headers.get("Accept")).toBe("application/json");
    expect(options.headers.get("X-App")).toBe("veyro");
  });

  it.each(["post", "put", "patch"])(
    "sends JSON for %s",
    async (method) => {
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(null, { status: 204 })
      );
      vi.stubGlobal("fetch", fetchMock);

      const client = createHttpClient();
      expect(await client[method]("/items", { name: "Test" })).toBeNull();
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe("/items");
      expect(options.method).toBe(method.toUpperCase());
      expect(options.headers.get("Content-Type")).toBe("application/json");
      expect(options.body).toBe('{"name":"Test"}');
    }
  );

  it("sends a DELETE request", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 })
    );
    vi.stubGlobal("fetch", fetchMock);

    const client = createHttpClient();
    expect(await client.delete("/items/1")).toBeNull();
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("throws HttpError with the status and response data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response('{"message":"Not found"}', {
        status: 404,
        headers: { "Content-Type": "application/json" }
      })
    ));

    const client = createHttpClient();
    const error = await client.get("/missing").catch((err) => err);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(404);
    expect(error.data).toEqual({ message: "Not found" });
  });
});

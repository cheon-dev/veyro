export class HttpError extends Error {
  constructor(response, data) {
    super(`HTTP ${response.status} ${response.statusText}`.trim());
    this.name = "HttpError";
    this.status = response.status;
    this.data = data;
  }
}

export function createHttpClient({ baseURL = "", headers = {} } = {}) {
  async function request(method, path, body) {
    const url = baseURL
      ? `${baseURL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`
      : path;

    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has("Accept")) {
      requestHeaders.set("Accept", "application/json");
    }

    const options = { method, headers: requestHeaders };

    if (body !== undefined) {
      if (!requestHeaders.has("Content-Type")) {
        requestHeaders.set("Content-Type", "application/json");
      }
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const text = await response.text();
    let data = text || null;

    if (text && response.headers.get("Content-Type")?.includes("json")) {
      try {
        data = JSON.parse(text);
      } catch (error) {
        if (response.ok) throw error;
      }
    }

    if (!response.ok) throw new HttpError(response, data);
    return data;
  }

  return {
    get: (path) => request("GET", path),
    post: (path, body) => request("POST", path, body),
    put: (path, body) => request("PUT", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path)
  };
}

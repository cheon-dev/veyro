# HTTP Client

VEYRO provides an HTTP client through the `@veyro/http` package. It uses the browser's native Fetch API.

## Installation

```bash
pnpm add @veyro/http
```

## **Creating a Client**
Use `createHttpClient()` to create a reusable client with a base URL and default headers.

```
import { createHttpClient } from "@veyro/http";

const api = createHttpClient({
  baseURL: "https://api.example.com",
  headers: {
    Authorization: "Bearer YOUR_TOKEN"
  }
});
```

The base URL is automatically combined with request paths.

## **HTTP Methods**
The client supports GET, POST, PUT, PATCH, and DELETE.

```
const users = await api.get("/users");

const newUser = await api.post("/users", {
  name: "Alex"
});

const updatedUser = await api.put("/users/1", {
  name: "Alex Updated"
});

const partialUpdate = await api.patch("/users/1", {
  name: "Alex"
});

await api.delete("/users/1");
```

JSON request bodies are serialized automatically. The client adds `Content-Type: application/json` when a body is provided and no content type is already set. It also adds `Accept: application/json` by default.

## **TypeScript Response Types**
You can specify the expected response type using a generic.

```
interface User {
  id: number;
  name: string;
}

const users = await api.get<User[]>("/users");
```

Without a specified type, the response is typed as `unknown`.

## **Handling Errors**
Non-successful HTTP responses throw an `HttpError`.

```
import { HttpError } from "@veyro/http";

try {
  const user = await api.get("/users/1");
} catch (error) {
  if (error instanceof HttpError) {
    console.log(error.status);
    console.log(error.data);
  }
}
```

`HttpError` provides:

Property | Description

`status` | HTTP response status code.

`data` | Parsed JSON or text response data.

Network errors and other Fetch API errors are not converted into `HttpError`.

## **Current Limitations**
The initial HTTP client version provides basic Fetch API functionality. It does not yet include:

- Request and response interceptors.
- Automatic retries.
- Request cancellation helpers.
- Built-in timeout configuration.
- Automatic authentication token management.
- Query parameter serialization helpers.
The HTTP client is experimental and its API may change as VEYRO.js develops.

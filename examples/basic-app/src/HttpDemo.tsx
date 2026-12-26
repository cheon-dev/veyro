import { createHttpClient, HttpError } from "@veyro/http";
import { useState } from "@veyro/runtime";

const client = createHttpClient({
  baseURL: "https://jsonplaceholder.typicode.com"
});

interface Post {
  id: number;
  title: string;
}

export default function HttpDemo() {
  const [message, setMessage] = useState("No post loaded yet.");
  const [loading, setLoading] = useState(false);

  async function loadPost() {
    setLoading(true);
    try {
      const post = await client.get<Post>("/posts/1");
      setMessage(post.title);
    } catch (error) {
      setMessage(
        error instanceof HttpError
          ? `Request failed: HTTP ${error.status}`
          : "Could not load the post."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h2>HTTP client demo</h2>
      <button disabled={loading} onClick={loadPost}>
        {loading ? "Loading..." : "Load post"}
      </button>
      <p>{message}</p>
    </section>
  );
}

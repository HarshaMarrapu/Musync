const API_BASE = "http://localhost:8080";

export async function getSongs(token, search = "") {
  const params = new URLSearchParams();

  params.set("page", "0");
  params.set("size", "1000");

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(
    `${API_BASE}/api/songs?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }

  if (!response.ok) {
    const text = await response.text();

    throw new Error(
      text || "Failed to load songs"
    );
  }

  const data = await response.json();

  return data.content || [];
}

export async function getSongByTitle(token, title) {
  const encodedTitle = encodeURIComponent(title);

  const response = await fetch(
    `${API_BASE}/api/songs/title/${encodedTitle}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (response.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }

  if (!response.ok) {
    const text = await response.text();

    throw new Error(
      text || "Song not found"
    );
  }

  return response.json();
}
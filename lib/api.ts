// lib/api.ts
export async function createRoom(name: string) {
  const res = await fetch("http://localhost:4000/create-room", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Failed to create room");
  }

  return res.json(); // expect { id, name, ... }
}

// lib/api.ts
export async function getToken(roomId: string, userName: string, role: string) {
  const res = await fetch("http://localhost:4000/get-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, userName, role }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Failed to get token");
  }

  const data = await res.json(); // { token: "..." }
  console.log("Raw token response from backend:", data);
  if (!data?.token || typeof data.token !== "string") {
    throw new Error("Invalid token from server");
  }
  return data; // caller should do: const { token } = await getToken(...)
}


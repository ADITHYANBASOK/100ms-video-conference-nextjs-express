
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [roomName, setRoomName] = useState("");
  const [roomId, setRoomId] = useState("");

  const handleCreate = async () => {
    try {
      const room = await createRoom(roomName || "my-room");
      if (!room?.id) throw new Error("Room ID is undefined");

      // creator becomes the host — include role=host in URL so RoomPage requests host token
      router.push(`/room/${room.id}?role=host`);
    } catch (err) {
      console.error("Create room failed:", err);
      alert("Failed to create room: " + (err as Error).message);
    }
  };

  const handleJoin = () => {
    if (!roomId.trim()) return;
    // default joiners are guests (not host)
    router.push(`/room/${roomId.trim()}?role=guest`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6">
      <h1 className="text-4xl font-bold">🎥 100ms Video Conference</h1>

      <div className="flex flex-col gap-3 mt-6">
        <input
          className="px-4 py-2 rounded text-black"
          placeholder="Enter room name"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <button
          onClick={handleCreate}
          className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded"
        >
          Create Room (you will be Host)
        </button>
      </div>

      <div className="flex flex-col gap-3 mt-8">
        <input
          className="px-4 py-2 rounded text-black"
          placeholder="Enter room ID to join"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />
        <button
          onClick={handleJoin}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded"
        >
          Join Room (you will be Guest)
        </button>
      </div>
    </div>
  );
}


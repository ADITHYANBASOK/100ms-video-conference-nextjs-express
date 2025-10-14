
"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  HMSRoomProvider,
  useHMSActions,
  useHMSStore,
  selectPeers,
  selectIsLocalAudioEnabled,
  selectIsLocalVideoEnabled,
  // selector for local peer
  // (selectLocalPeer usually exists in 100ms react-sdk; it returns the local peer object)
  selectLocalPeer,
} from "@100mslive/react-sdk";
import { getToken } from "@/lib/api";

function getPeerRole(peer: any): string {
  return (
    peer?.roleName ??
    peer?.role?.name ??
    peer?.role?.roleName ??
    peer?.role_id ??
    "participant"
  );
}

function RoomInner({
  userName,
  roomId,
  requestedRole,
}: {
  userName: string;
  roomId: string;
  requestedRole: string;
}) {
  const peers = useHMSStore(selectPeers);
  const localPeer = useHMSStore(selectLocalPeer) as any;
  const localAudioEnabled = useHMSStore(selectIsLocalAudioEnabled);
  const localVideoEnabled = useHMSStore(selectIsLocalVideoEnabled);
  const hmsActions = useHMSActions();
  const router = useRouter();

  const isJoiningRef = useRef(false);
  const joinedRef = useRef(false);

  // Determine if local peer has endRoom permission (runtime-safe)
  const canEndRoom = !!(localPeer?.role?.permissions?.endRoom);

  useEffect(() => {
    if (!roomId || !userName) return;
    if (isJoiningRef.current) return;

    isJoiningRef.current = true;

    (async () => {
      try {
        console.log("Joining room:", roomId, "as", userName, "role:", requestedRole);
        const data = await getToken(roomId, userName, requestedRole); // { token }
        const token = data.token;
        console.log("Token received:", token);
        if (!token || typeof token !== "string") throw new Error("Invalid token");

        await hmsActions.join({ authToken: token, userName });
        joinedRef.current = true;
        console.log("✅ Joined room successfully");
      } catch (err) {
        console.error("Failed to join room:", err);
        alert("Failed to join room: " + (err as Error).message);
        // optional: redirect back to home on failure
        // router.push("/");
      } finally {
        isJoiningRef.current = false;
      }
    })();

    // cleanup
    return () => {
      (async () => {
        try {
          if (joinedRef.current) {
            await hmsActions.leave();
            console.log("Left room (cleanup)");
          }
        } catch (e) {
          console.warn("Error while leaving room (cleanup)", e);
        }
      })();
    };
  }, [roomId, userName, requestedRole, hmsActions, router]);

  async function toggleAudio() {
    try {
      await hmsActions.setLocalAudioEnabled(!localAudioEnabled);
    } catch (err) {
      console.error("toggleAudio failed", err);
    }
  }

  async function toggleVideo() {
    try {
      await hmsActions.setLocalVideoEnabled(!localVideoEnabled);
    } catch (err) {
      console.error("toggleVideo failed", err);
    }
  }

  async function leaveMeeting() {
    try {
      await hmsActions.leave();
      router.push("/");
    } catch (err) {
      console.error("leaveMeeting failed", err);
    }
  }

  async function endRoomForAll() {
    try {
      // only allowed if role has permission; hmsActions.endRoom will reject otherwise
      const lock = false; // or true to lock the room for future joins
      const reason = "Meeting ended by host";
      await hmsActions.endRoom(lock, reason);
      // after ending room, redirect home
      router.push("/");
    } catch (err) {
      console.error("endRoom failed", err);
      alert("Failed to end room: " + (err as Error).message);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Room: {roomId}</h1>
        <div className="text-sm opacity-80">You: {userName}</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {peers.map((peer: any) => (
          <div
            key={peer.id}
            className="border p-3 bg-gray-800 rounded-lg flex flex-col items-center"
          >
            <video
              autoPlay
              playsInline
              muted={peer.isLocal}
              ref={(el) => {
                if (el && peer.videoTrack)
                  hmsActions.attachVideo(peer.videoTrack, el).catch(console.error);
              }}
              className="w-full h-40 rounded object-cover bg-black"
            />
            <p className="mt-2">{peer.name}</p>
            <div className="mt-1 text-xs opacity-75">
              {peer.isLocal ? "You" : getPeerRole(peer)}
            </div>
          </div>
        ))}
      </div>

      {/* Control bar */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-neutral-800/60 backdrop-blur-md rounded-2xl px-4 py-3 flex items-center gap-4 shadow-lg">
        <button
          onClick={toggleAudio}
          className="px-3 py-2 rounded bg-white/10 hover:bg-white/20"
          title={localAudioEnabled ? "Mute" : "Unmute"}
        >
          {localAudioEnabled ? "🔊 Unmute" : "🔈 Mute"}
        </button>

        <button
          onClick={toggleVideo}
          className="px-3 py-2 rounded bg-white/10 hover:bg-white/20"
          title={localVideoEnabled ? "Turn camera off" : "Turn camera on"}
        >
          {localVideoEnabled ? "📷 On" : "📷 Off"}
        </button>

        <button
          onClick={leaveMeeting}
          className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white"
          title="Leave meeting"
        >
          🚪 Leave
        </button>

        {/* Show End Room only to peers with endRoom permission (host typically) */}
        {canEndRoom && (
          <button
            onClick={endRoomForAll}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white"
            title="End meeting for everyone"
          >
            ⛔ End Room (All)
          </button>
        )}

        <div className="ml-4 text-sm opacity-80">
          Mic: {localAudioEnabled ? "On" : "Off"} • Cam: {localVideoEnabled ? "On" : "Off"}
        </div>
      </div>
    </div>
  );
}

export default function RoomPage() {
  const params = useParams();
  const search = useSearchParams();
  const rawRoomId = params.roomid;
  const roomId = Array.isArray(rawRoomId) ? rawRoomId[0] : rawRoomId;
  const requestedRole = (search?.get("role") || "guest") as string;

  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    if (roomId) setUserName(`User_${Math.floor(Math.random() * 1000)}`);
  }, [roomId]);

  if (!roomId) return <div>Loading room...</div>;
  if (!userName) return <div>Generating user...</div>;

  return (
    <HMSRoomProvider>
      <RoomInner userName={userName} roomId={roomId} requestedRole={requestedRole} />
    </HMSRoomProvider>
  );
}

// server/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import HMS from "@100mslive/server-sdk";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// initialize SDK (v0.3.x)
const hms = new HMS.SDK(process.env.HMS_ACCESS_KEY, process.env.HMS_SECRET);

app.post("/create-room", async (req, res) => {
  try {
    const room = await hms.rooms.create({
      name: req.body.name || `room-${Date.now()}`,
      description: "100ms room from Express backend",
      template_id: process.env.TEMPLATE_ID,
    });
    console.log("Created room:", room?.id);
    return res.status(200).json(room);
  } catch (err) {
    console.error("❌ Create room error:", err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
});

app.post("/get-token", async (req, res) => {
  try {
    const { roomId, userName, role } = req.body;
    console.log("get-token request:", { roomId, userName, role });

    // IMPORTANT: use camelCase keys (roomId, userId) per server-sdk examples
    const raw = await hms.auth.getAuthToken({
      roomId: roomId,
      userId: userName, // <-- userId (not user_name) for this SDK version
      role,
    });

    // raw might be a string or an object { token: string }
    const token = typeof raw === "string" ? raw : raw?.token;

    console.log("raw token result:", raw);
    if (!token || typeof token !== "string") {
      console.error("Auth token generation failed:", raw);
      return res.status(500).json({ error: "Auth token generation failed" });
    }

    // Return token string inside an object for frontend convenience
    return res.status(200).json({ token });
  } catch (err) {
    console.error("❌ Token generation failed:", err);
    return res.status(500).json({ error: err?.message || String(err) });
  }
});

app.listen(4000, () => console.log("✅ Server running on http://localhost:4000"));

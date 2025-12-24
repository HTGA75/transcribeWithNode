// import { WebSocketServer } from "ws";

// const PORT = 8080;

// const wss = new WebSocketServer({ port: PORT });

// console.log(`WebSocket server running on ws://localhost:${PORT}`);

// wss.on("connection", (ws) => {
//   console.log("🟢 Browser connected");

//   ws.on("message", (data) => {
//     // data is a Buffer
//     console.log("🎧 received chunk:", data.length, "bytes");
//   });

//   ws.on("close", () => {
//     console.log("🔴 Browser disconnected");
//   });
// });

import { WebSocketServer } from "ws";
import { createClient, LiveTranscriptionEvents } from "@deepgram/sdk";
import dotenv from "dotenv";

dotenv.config();

const PORT = 8080;
const wss = new WebSocketServer({ port: PORT });

console.log(`WebSocket server running on ws://localhost:${PORT}`);

wss.on("connection", async (ws) => {
  console.log("🟢 Browser connected");

  try {
    // STEP 1: Create Deepgram client
    const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

    // STEP 2: Create live transcription connection
    // const dgConnection = await deepgram.listen.live({
    //   model: "nova-3",
    //   language: "en-US",
    //   smart_format: true,
    //   // interim_results: true,
    //   encoding: "linear16",
    //   sample_rate: 48000,
    //   channels: 1,
    // });
    // //dgconnection and ws are not the same thing => ws is browser connection, dgConnection is deepgram connection

    // // STEP 3: Deepgram event handlers
    // dgConnection.on(LiveTranscriptionEvents.Open, () => {
    //   console.log("🧠 Deepgram connection opened");
    // });

    // dgConnection.on(LiveTranscriptionEvents.Transcript, (data) => {
    //   const transcript =
    //     data.channel?.alternatives?.[0]?.transcript;

    //   if (transcript) {
    //     console.log("📝", transcript);
    //     // Send transcript back to browser
    //     ws.send(JSON.stringify({ type: "transcript", text: transcript }));
    //   }
    // });

    // dgConnection.on(LiveTranscriptionEvents.Metadata, (data) => {
    //   // optional
    //   // console.log("metadata", data);
    // });

    // dgConnection.on(LiveTranscriptionEvents.Error, (err) => {
    //   console.error("🔴 Deepgram error:", err);
    //   ws.send(JSON.stringify({ type: "error", message: err.message }));
    // });

    // dgConnection.on(LiveTranscriptionEvents.Close, () => {
    //   console.log("🧠 Deepgram connection closed");
    // });

    // // STEP 4: Pipe browser audio → Deepgram
    // ws.on("message", (audioChunk) => {
    //   console.log("📦 chunk received", audioChunk.length);
      
    //   try {
    //     if (dgConnection && dgConnection.getReadyState?.() === 1) {
    //       dgConnection.send(audioChunk);
    //     } else {
    //       console.warn("⚠️ Deepgram connection not ready, state:", dgConnection.getReadyState?.());
    //     }
    //   } catch (err) {
    //     console.error("Error sending to Deepgram:", err);
    //   }
    // });
    let dgConnection = null;

    ws.on("message", (audioChunk) => {
      console.log("📦 chunk received", audioChunk.length);

      if (!dgConnection || dgConnection.getReadyState() === 3) {
        dgConnection = deepgram.listen.live({
          model: "nova-3",
          language: "en-US",
          smart_format: true,
          encoding: "linear16",
          sample_rate: 48000,
          channels: 1,
        });

        dgConnection.on(LiveTranscriptionEvents.Open, () => {
          console.log("🧠 Deepgram connection opened");
        });

        dgConnection.on(LiveTranscriptionEvents.Transcript, (data) => {
          const alt = data.channel?.alternatives?.[0];
          if (alt?.transcript && data.is_final) {
            ws.send(JSON.stringify({
              type: "transcript",
              text: alt.transcript,
            }));
          }
        });

        dgConnection.on(LiveTranscriptionEvents.Close, () => {
          console.log("🧠 Deepgram connection closed");
        });

        dgConnection.on(LiveTranscriptionEvents.Error, (err) => {
          console.error("❌ Deepgram error:", err);
        });
      }

      if (dgConnection.getReadyState() === 1) {
        dgConnection.send(audioChunk);
      }
    });


    ws.on("close", () => {
      console.log("🔴 Browser disconnected");
      dgConnection.requestClose();
    });

  } catch (err) {
    console.error("❌ Failed to establish Deepgram connection:", err);
    ws.send(JSON.stringify({ type: "error", message: "Failed to connect to Deepgram" }));
    ws.close();
  }
});
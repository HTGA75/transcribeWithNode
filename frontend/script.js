//this file is used to record audio from the user's webcam for 5 seconds and then display the recorded video in a video element only on Mozilla Firefox browser
//To use this in chrome, change the mimeType to 'video/mp4' in the options object and also change the file extension of the blob to .mp4 
//But this is not working because chrome does not support recording in mp4 format yet? => https://stackoverflow.com/questions/58692302/mediarecorder-with-mp4-mimetype-not-working-in-chrome

// const btn = document.createElement('button');
// btn.innerText = 'Click Me';
// document.body.appendChild(btn);

// const audio = document.createElement("audio");
// audio.controls = true;
// document.body.appendChild(audio);
// const source = document.createElement("source");
// audio.appendChild(source);

// const mediaData = {};

// btn.addEventListener('click', () => {
//     if (navigator.mediaDevices) {
//     console.log("getUserMedia supported.");

//     const constraints = { audio: true };
//     const chunks = [];

//     navigator.mediaDevices
//         .getUserMedia(constraints)
//         .then((stream) => {
//         const options = {
//             mimeType: "audio/webm",
//         };
//         const mediaRecorder = new MediaRecorder(stream, options);

//         console.log(mediaRecorder.mimeType); // would return 'audio/webm'
//         mediaRecorder.start();
//         console.log("MediaRecorder started", mediaRecorder);

//         mediaRecorder.ondataavailable = function (e) {
//             chunks.push(e.data);
//         };
//         console.log(chunks);
//         mediaRecorder.onstop = function (e) {
//             const blob = new Blob(chunks, { type: "audio/webm" });
//             mediaData.blob = blob;
//             mediaData.url = URL.createObjectURL(blob);
//             mediaData.filename = "test.webm";
//             mediaData.type = "audio/webm";
//             source.src = mediaData.url;
//             source.type = "audio/webm"; //to show the recorded audio in the audio element
//             audio.load();//no need to call load(), the audio plays without it because we are adding the source element before calling play()
//             audio.play();
//             stream.getTracks().forEach((track) => track.stop());
//             console.log("data available after MediaRecorder.stop() called.", mediaData);    
//         };

//         setTimeout(() => {
//             mediaRecorder.stop();//logging in the console but still accessing the camera because of the stream
//             console.log("stopped");//to stop the stream after stopping the recorder
//         }, 5000);
//         })
//         .catch((error) => {
//         console.error(error.message);
//         });
//     }
// });



//Chutiyapa: was trying to get SSE working in the frontend to receive messages from the backend server
// fetch("http://localhost:5000/")
//   .then((response) => response.text())
//   .then((data) => {
//     console.log(data);
//   }
// );

// const eventSource = new EventSource("http://localhost:5000/stream");

// eventSource.onmessage = (event) => {
//   const data = JSON.parse(event.data);
//   console.log(data.message); // "Hello 0", "Hello 1", etc.
// };

// eventSource.onerror = () => {
//   console.log("Connection closed");
//   eventSource.close();
// };

// const eventSource1 = new EventSource("http://localhost:5000/transcribe");

// eventSource1.onmessage = (event) => {
//   const data = JSON.parse(event.data);
//   console.log("Transcription:", data.transcript); // Browser console
// };



// let socket;
// let mediaRecorder;

// document.getElementById("start").onclick = async () => {
//   // 1️⃣ connect websocket
//   socket = new WebSocket("ws://localhost:8080");

//   socket.onopen = () => {
//     console.log("🔗 WebSocket connected");
//   };

//   socket.onerror = (e) => {
//     console.error("WebSocket error", e);
//   };

//   // 2️⃣ get microphone
//   const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

//   // 3️⃣ create MediaRecorder
//   mediaRecorder = new MediaRecorder(stream, {
//     // mimeType: "audio/webm;codecs=opus",
//     mimeType: "audio/webm",
//   });
//   console.log("mime type", mediaRecorder.mimeType);

//   // 4️⃣ send chunks LIVE
//   mediaRecorder.ondataavailable = (event) => {
//     console.log("🎧 dataavailable", event.data.size);
//     if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
//       socket.send(event.data);
//     }
//   };
//   console.log("MediaRecorder supported:", window.MediaRecorder);

//   mediaRecorder.onstart = () => {
//     console.log("🎙️ MediaRecorder started");
//   };

//   // 🔑 timeslice = streaming mode
//   mediaRecorder.start(250); // every 250ms

//   console.log("🎙️ recording + streaming started");
// };

// document.getElementById("stop").onclick = () => {
//   mediaRecorder?.stop();
//   socket?.close();
//   console.log("⏹️ stopped");
// };

const socket = new WebSocket("ws://localhost:8080");

socket.onopen = async () => {
  console.log("✅ WebSocket connected");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioContext = new AudioContext({ sampleRate: 48000 });

  await audioContext.audioWorklet.addModule("audioProcessor.js");

  const source = audioContext.createMediaStreamSource(stream);
  const worklet = new AudioWorkletNode(audioContext, "audio-processor");

  worklet.port.onmessage = (event) => {
    const float32 = event.data;
    const int16 = convertFloat32ToInt16(float32);
    socket.send(int16);
  };

  source.connect(worklet);
};

socket.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);
    if (data.type === "transcript") {
      console.log("📝 Transcript:", data.text);
      // Display transcript on page
      displayTranscript(data.text);
    } else if (data.type === "error") {
      console.error("❌ Server error:", data.message);
    }
  } catch (err) {
    console.error("Error parsing message:", err);
  }
};

socket.onerror = (error) => {
  console.error("❌ WebSocket error:", error);
};

socket.onclose = () => {
  console.log("🔴 WebSocket closed");
};

function displayTranscript(text) {
  let transcriptDiv = document.getElementById("transcript");
  if (!transcriptDiv) {
    transcriptDiv = document.createElement("div");
    transcriptDiv.id = "transcript";
    transcriptDiv.style.cssText = "padding: 20px; margin: 20px; border: 1px solid #ccc; min-height: 100px; font-family: Arial;";
    document.body.appendChild(transcriptDiv);
  }
  transcriptDiv.innerHTML += text + " ";
}

function convertFloat32ToInt16(float32) {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    pcm16[i] = Math.max(-1, Math.min(1, float32[i])) * 0x7fff;
  }
  return pcm16.buffer; // 👈 THIS is what you send
}


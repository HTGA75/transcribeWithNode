const socket = new WebSocket("ws://localhost:8080");

let audioContext;
let worklet;
let source;
let isRecording = false;

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const statusEl = document.getElementById("status");
const clearBtn = document.getElementById("clearBtn");
let transcriptDiv = document.getElementById("transcript");

startBtn.onclick = async () => {
  if (isRecording) return;

  statusEl.textContent = "Recording…";
  startBtn.disabled = true;
  stopBtn.disabled = false;
  isRecording = true;

  if (!audioContext) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContext = new AudioContext({ sampleRate: 48000 });

    await audioContext.audioWorklet.addModule("audioProcessor.js");

    source = audioContext.createMediaStreamSource(stream);
    worklet = new AudioWorkletNode(audioContext, "audio-processor");

    worklet.port.onmessage = (event) => {
      if (!isRecording) return;

      const float32 = event.data;
      const pcm16 = convertFloat32ToInt16(float32);
      socket.send(pcm16);
    };

    source.connect(worklet);
  }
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
  clearBtn.disabled = false; 
  
  transcriptDiv.innerHTML += text + " ";
}

function convertFloat32ToInt16(float32) {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    pcm16[i] = Math.max(-1, Math.min(1, float32[i])) * 0x7fff;
  }
  return pcm16.buffer; 
}

stopBtn.onclick = () => {
  if (!isRecording) return;

  statusEl.textContent = "Stopped";
  startBtn.disabled = false;
  stopBtn.disabled = true;
  isRecording = false;
};

clearBtn.onclick = () => {
  transcriptDiv.innerHTML = "";
  clearBtn.disabled = true;
}

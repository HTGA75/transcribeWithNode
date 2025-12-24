# 🎙️ Typist — Real-Time Voice-to-Text Desktop App

Typist is a cross-platform desktop application that converts live speech into text in real time using **Deepgram’s streaming speech-to-text API**, built with **Tauri**, **Node.js**, and modern browser audio APIs.

This project focuses on the **core voice-to-text workflow** rather than UI polish, demonstrating practical skills in building AI-powered desktop applications.

---

## ✨ Features

* **Push-to-Talk recording**

  * Explicit **Start / Stop recording** controls
  * Clear visual feedback of recording state
* **Real-time transcription**

  * Low-latency streaming transcription using Deepgram
* **Reliable audio capture**

  * Uses `AudioWorklet` for raw PCM audio capture (no containerized formats)
* **Cross-platform desktop app**

  * Built with Tauri (Windows / macOS / Linux)
* **Clean separation of concerns**

  * Frontend: UI + audio capture
  * Backend: streaming + transcription
  * Tauri: desktop shell

---

## 🏗️ Architecture Overview

```
root/
├─ frontend/        # UI, audio capture, push-to-talk
├─ backend/         # WebSocket server + Deepgram integration
└─ src-tauri/       # Tauri desktop wrapper (Rust)
```

### Frontend

* Plain **HTML + JavaScript**
* Uses:

  * `getUserMedia` for microphone access
  * `AudioWorklet` for real-time raw audio capture
* Converts audio to **16-bit PCM** and streams it via WebSockets
* Handles:

  * Start / Stop recording
  * Visual recording state
  * Displaying transcriptions

### Backend

* Node.js WebSocket server
* Lazily creates Deepgram live transcription connections
* Streams raw PCM audio to Deepgram
* Sends finalized transcripts back to the frontend

### Tauri

* Wraps the web app into a native desktop window
* Enables cross-platform distribution
* No frontend framework required

---

## 🔊 Why AudioWorklet + Raw PCM?

Instead of using `MediaRecorder` (which produces containerized formats like WebM), this project uses **raw PCM audio** via `AudioWorklet`.

**Benefits:**

* Lower latency
* No container headers
* Predictable audio format
* More reliable real-time transcription

This mirrors production-grade voice-to-text pipelines.

---

## ▶️ Push-to-Talk Behavior

* **Start Recording**

  * Audio is captured and streamed to the backend
* **Stop Recording**

  * Audio streaming pauses
  * Deepgram connection remains open for fast resume
  * Silence does **not** consume transcription usage

This design balances responsiveness and efficient API usage.

---

## 📁 Example Files

This repository includes example scripts for isolated testing:

* `frontend/example.js`

  * Used to test browser microphone access independently
* `backend/src/deepgramEg.js`

  * Standalone Deepgram example for verifying API key and streaming behavior

These examples are **not part of the main app flow**, but are included for debugging and reference.

---

## 🧪 Known Limitations & Assumptions

* Single-speaker transcription (no diarization)
* English language (`en-US`)
* No punctuation fine-tuning
* No offline transcription
* Minimal UI by design (focus on functionality)

These tradeoffs were made intentionally per the assignment guidelines.

---

## ⚙️ Prerequisites

### General

* **Node.js** (v18+ recommended)
* **Deepgram API key**

### For Desktop (Tauri)

* **Rust & Cargo**
* **Platform build tools**

  * **Windows**: Microsoft Visual Studio C++ Build Tools
  * **macOS**: Xcode Command Line Tools
  * **Linux**: `build-essential` (or equivalent)

> ⚠️ This project was primarily tested on **Windows**, but uses cross-platform tooling and is expected to work on macOS and Linux with the same setup.

---

## 🔐 Environment Variables

The backend requires a Deepgram API key.

Create a `.env` file in the `backend/` directory using the provided example:

```bash
backend/.env.example
```

Copy the example environment file and add your API key:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
copy .env.example .env
```

---

## 🚀 Running the Project (Development)

### 1. Clone the repository

```bash
git clone <repo-url>
cd TRANSCRIBEWITHNODE
```

### 2. Setup backend

```bash
cd backend
npm install
```

Create a `.env` file:

```env
DEEPGRAM_API_KEY=your_api_key_here
```

Start the backend:

```bash
npm start
```

### 3. Run the desktop app

From the project root:

```bash
npx tauri dev
```

Allow microphone access when prompted.

---

## 🎥 Demo Video

A short demo video demonstrating:

* App startup
* Push-to-talk recording
* Real-time transcription
* Stop recording behavior

📺 **Demo link:** *([Drive link here](https://drive.google.com/file/d/1SlnjiuwUCGzN2nIu41DLOaJINebsXN_j/view?usp=sharing))*

---

## 🧠 Design Philosophy

This project prioritizes:

* Correctness over polish
* Clear data flow over abstractions
* Reliability over feature creep

The architecture is intentionally simple, maintainable, and extensible.

---

## 📌 Summary

Typist demonstrates:

* Real-time audio streaming
* AI speech-to-text integration
* Cross-platform desktop development
* Clean separation of concerns
* Practical engineering decisions
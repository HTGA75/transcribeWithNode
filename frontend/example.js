const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const liveVideo = document.getElementById('liveVideo');
const recordedVideo = document.getElementById('recordedVideo');

let mediaRecorder;
let recordedChunks = [];
let mediaStream;

// Function to start the camera and set up the recorder
async function startCameraAndRecording() {
    try {
        // 1. Get access to the user's camera and microphone
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        liveVideo.srcObject = mediaStream;
        
        // 2. Create a MediaRecorder instance
        mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'video/webm' }); // webm is widely supported

        // 3. Register event handlers
        mediaRecorder.ondataavailable = handleDataAvailable;
        mediaRecorder.onstop = handleStop;

        // 4. Start recording
        mediaRecorder.start();  
        console.log("Recording started");
        startButton.disabled = true;
        stopButton.disabled = false;
    } catch (error) {
        console.error('Error accessing media devices:', error);
        alert(`Could not start camera: ${error.name}`);
    }
}

// Function to stop recording
function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        console.log("Recording stopped");
        startButton.disabled = false;
        stopButton.disabled = true;
    }
}

// Event handler for when data chunks are available
function handleDataAvailable(event) {
    if (event.data.size > 0) {
        recordedChunks.push(event.data);
    }
}

// Event handler for when recording stops
function handleStop(event) {
    // 5. Combine chunks into a single Blob
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    recordedChunks = [];

    // 6. Create a URL for the Blob and set it as the source for the playback video element
    const videoUrl = URL.createObjectURL(blob);
    recordedVideo.src = videoUrl;
    // The video can now be played back using its controls

    // Optional: Stop the live camera tracks to turn off the webcam light
    mediaStream.getTracks().forEach(track => track.stop());
    liveVideo.srcObject = null;
}

// Add event listeners to buttons
startButton.addEventListener('click', startCameraAndRecording);
stopButton.addEventListener('click', stopRecording);

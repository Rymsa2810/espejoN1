const videoElement = document.getElementById('inputVideo');
const canvasElement = document.getElementById('outputCanvas');
const renderer = new THREE.WebGLRenderer({ canvas: canvasElement, alpha: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2;

renderer.setSize(window.innerWidth, window.innerHeight);
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

// Puntos 3D del rostro
const geometry = new THREE.BufferGeometry();
const MAX_POINTS = 468; // MediaPipe FaceMesh tiene 468 puntos
const positions = new Float32Array(MAX_POINTS * 3);
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const material = new THREE.PointsMaterial({ color: 0xd19a3c, size: 0.01 });
const points = new THREE.Points(geometry, material);
scene.add(points);

// Inicializar FaceMesh
const faceMesh = new FaceMesh.FaceMesh({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4/${file}`,
});
faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6
});

faceMesh.onResults(onResults);

// Cámara web con MediaPipe utils
const mpCamera = new Camera(videoElement, {
  onFrame: async () => {
    await faceMesh.send({ image: videoElement });
  },
  width: 1280,
  height: 720,
});
mpCamera.start();

function onResults(results) {
  if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) return;

  const landmarks = results.multiFaceLandmarks[0];
  const positionsArray = geometry.attributes.position.array;

  // Actualiza los puntos 3D
  for (let i = 0; i < landmarks.length; i++) {
    const x = (landmarks[i].x - 0.5) * 2;
    const y = -(landmarks[i].y - 0.5) * 2;
    const z = -landmarks[i].z * 2;
    positionsArray[i * 3] = x;
    positionsArray[i * 3 + 1] = y;
    positionsArray[i * 3 + 2] = z;
  }
  geometry.attributes.position.needsUpdate = true;
}

// Animación render loop
function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

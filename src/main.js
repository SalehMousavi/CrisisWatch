import * as THREE from 'three';


const canvasContainer = document.querySelector('#canvasContainer');
// Set up the scene, camera, and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, canvasContainer.offsetWidth / canvasContainer.offsetHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('canvas')
});



renderer.setSize(canvasContainer.offsetWidth, canvasContainer.offsetHeight);
//document.body.appendChild(renderer.domElement);

// Add a cube to the scene
const geometry = new THREE.BoxGeometry();
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

camera.position.z = 5;

//Added to just play around with the buttons
const but1 = document.getElementById('but1'); 
but1.addEventListener("click", changeSpeed);

function changeSpeed() {
  cube.rotation.x += 0.1;
  cube.rotation.y += 0.1;
  console.log("Changed cube rotation");
}
//Added to just play around with the buttons

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  renderer.render(scene, camera);
}

animate();


import * as THREE from 'three';
import * as crisis from './crises.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let begin = false;
let loaded = false;
let crisisList = [];
let country = "Sudan"; //palestine not working idk why, need more apis

// get the html div element that contains the canvas
const canvasContainer = document.querySelector('#canvasContainer');

// Set up the scene, camera, and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, canvasContainer.offsetWidth / canvasContainer.offsetHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('canvas')
});
renderer.setSize(canvasContainer.offsetWidth, canvasContainer.offsetHeight);
canvasContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.25;
controls.enableZoom = true;
controls.minDistance = 1.5;
controls.maxDistance = 10;

// declare variables to track mouse position and other mouse functionality
let targetRotationX = 0.05;
let targetRotationY = 0.02;
let mouseX = 0, mouseXOnMouseDown = 0, mouseY = 0, mouseYOnMouseDown = 0;
const windowHalfX = (window.innerWidth + canvasContainer.offsetWidth) / 2;
const windowHalfY = (window.innerHeight + canvasContainer.offsetHeight) / 2;
const slowingFactor = 0.98;
const dragFactor = 0.0002;

// event handler for when the mouse is clicked on the earth
function mouseClickEarth(event) {
  event.preventDefault();
  console.log("Mouse clicked");
  canvasContainer.removeEventListener('mousedown',mouseClickEarth);
  canvasContainer.addEventListener('mousemove', mouseMoveEarth);
  canvasContainer.addEventListener('mouseup', mouseUnclickEarth);
  mouseXOnMouseDown = event.clientX - windowHalfX;
  mouseYOnMouseDown = event.clientY - windowHalfY;
}

// event handler for when the mouse is unclicked on the earth
function mouseUnclickEarth(event) {
  console.log("Mouse unclicked");
  canvasContainer.removeEventListener('mouseup',mouseUnclickEarth);
  canvasContainer.removeEventListener('mousemove',mouseMoveEarth);
  canvasContainer.addEventListener('mousedown', mouseClickEarth);
}

// event handler for when the mouse is moved while clicked on the earth
function mouseMoveEarth(event) {
  console.log("Mouse moved");
  mouseX = event.clientX - windowHalfX;
  targetRotationX = ( mouseX - mouseXOnMouseDown ) * dragFactor;
  mouseY = event.clientY - windowHalfY;
  targetRotationY = ( mouseY - mouseYOnMouseDown ) * dragFactor;
}

canvasContainer.addEventListener("mousedown", mouseClickEarth);

renderer.setSize(canvasContainer.offsetWidth, canvasContainer.offsetHeight);
//document.body.appendChild(renderer.domElement);

const earthGeo = new THREE.SphereGeometry(0.5,32,32);

//const earthMat = new THREE.MeshBasicMaterial({color: 0xffffff});

// make the earth, ambient light and poitner light objects for the scene
const texture = new THREE.TextureLoader().load('mapearth.jpg');
const earthMat = new THREE.MeshPhongMaterial(({
  map: texture
}));
const earth = new THREE.Mesh(earthGeo, earthMat);
scene.add(earth);

const ambientLight = new THREE.AmbientLight(0xffffff,0.2);
scene.add(ambientLight);

const pointerLight = new THREE.PointLight(0xffffff,1);
pointerLight.position.set(0.5,0.6,1.2);
console.log("yo");
console.log(pointerLight);
scene.add(pointerLight);

// console.log(texture);
/* Old code
// Add a cube to the scene
// const geometry = new THREE.BoxGeometry();
// const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
// const cube = new THREE.Mesh(geometry, material);
// scene.add(cube);
*/

// move the camer outside of the earth
camera.position.z = 3;

/* Old code
// Added to just play around with the buttons
const but1 = document.getElementById('but1'); 
but1.addEventListener("click", changeSpeed);

function changeSpeed() {
  //earth.rotation.x += 0.1;
  earth.rotation.y += 0.1;
  console.log("Changed cube rotation");
}
// Added to just play around with the buttons
*/

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  earth.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), targetRotationX);
  earth.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), targetRotationY);
  targetRotationY *= slowingFactor;
  targetRotationX *= slowingFactor;
  controls.update();
  renderer.render(scene, camera);
}

async function runGetCrisis() {
  if(!loaded) {
    try {
      let result = await crisis.getCrisis(country);
      loaded = await result.status;
      crisisList = await result.list;
      //console.log(result.list);
    }
    catch(error) {
      console.log("Error: ", error);
    }
  }
  else {
    displayCrisisList();
  }
}

function displayCrisisList() {
  const crisisListElement = document.getElementById('crisisList');
  const countryElement = document.getElementById('countryName');
  countryElement.innerHTML = '';
  countryElement.innerHTML = "Country: " + country;

  crisisListElement.innerHTML = ''; // Clear any existing content

  crisisList.forEach(crisis => {
      const listItem = document.createElement('li');
      const info = document.createElement('p');
      info.textContent = crisis?.content;
      listItem.textContent = crisis?.name;
      const listChild = crisisListElement.appendChild(listItem);
      listChild.appendChild(info);
  });
}

function resetLoaded() {
  console.log("Resetting loaded");
  loaded = false;
}
// let now = new Date();
// let timeLast;
// if(!begin) {
//   timeLast = now.getMinutes();
//   begin = true;
//   runGetCrisis();
// }
// let timeNow = now.getMinutes();
// console.log(timeNow);
animate();
setInterval(runGetCrisis,1000);
setInterval(resetLoaded, 100000);

// if((timeNow - timeLast) > 1) {
//   console.log("1 minute passed");
//   runGetCrisis();
// }


import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.innerHTML = '';
document.body.appendChild(renderer.domElement);


const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const material = new THREE.MeshBasicMaterial({ 
  color: 0xff0000,
  wireframe: true 
});
const cubo = new THREE.Mesh(geometry, material);
scene.add(cubo);

camera.position.z = 4;


function animate() {
  requestAnimationFrame(animate);

  let escala = 1 + Math.sin(Date.now() * 0.003) * 0.3;
  cubo.scale.set(escala, escala, escala);

  renderer.render(scene, camera);
}
animate();
import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.innerHTML = '';
document.body.appendChild(renderer.domElement);

const cajaGeometry = new THREE.BoxGeometry(1, 3.5, 0.4);
const cajaMaterial = new THREE.MeshBasicMaterial({ color: 0x333333 });
const caja = new THREE.Mesh(cajaGeometry, cajaMaterial);
scene.add(caja);

const esferaGeometry = new THREE.SphereGeometry(0.35, 32, 32);

const esferaRoja = new THREE.Mesh(
  esferaGeometry, 
  new THREE.MeshBasicMaterial({ color: 0xff0000 })
);
esferaRoja.position.set(0, 1.2, 0.21);
scene.add(esferaRoja);

const esferaAmarilla = new THREE.Mesh(
  esferaGeometry, 
  new THREE.MeshBasicMaterial({ color: 0xffff00 })
);
esferaAmarilla.position.set(0, 0, 0.21);
scene.add(esferaAmarilla);

const esferaVerde = new THREE.Mesh(
  esferaGeometry, 
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);
esferaVerde.position.set(0, -1.2, 0.21);
scene.add(esferaVerde);

camera.position.z = 5;

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

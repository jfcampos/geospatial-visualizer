import * as THREE from "three";
import { modelContainer, scene } from "./scene";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let camera: THREE.PerspectiveCamera;

export function initRenderPipeline() {
	renderer = new THREE.WebGLRenderer({ antialias: true });

	const app = document.getElementById("app");
	app?.appendChild(renderer.domElement);

	camera = new THREE.PerspectiveCamera(
		75,
		window.innerWidth / window.innerHeight,
		0.1,
		1000,
	);
	camera.position.set(0, 2, 5);
	controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.dampingFactor = 0.25;
	controls.enableZoom = true;

	resize();
	animate();
}

function animate() {
	requestAnimationFrame(animate);
	controls.update();
	renderer.render(scene, camera);
}

function resize() {
	const w = window.innerWidth;
	const h = window.innerHeight;
	renderer.setSize(w, h);
	camera.aspect = w / h;
	camera.updateProjectionMatrix();
}

function zoomAll() {
	const box = new THREE.Box3().setFromObject(modelContainer);

	const size = box.getSize(new THREE.Vector3());
	const center = box.getCenter(new THREE.Vector3());

	const maxSize = Math.max(size.x, size.y, size.z);
	const distance = maxSize * 1.5;

	camera.position.set(center.x, center.y, center.z + distance);
	camera.lookAt(center);
}

export { renderer, camera, resize, zoomAll };

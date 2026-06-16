import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { modelContainer, scene } from "./scene";

let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let camera: THREE.PerspectiveCamera;

let orthoCamera: THREE.OrthographicCamera;

let renderingCamera: THREE.Camera;

export function initRenderPipeline() {
	renderer = new THREE.WebGLRenderer({ antialias: true });

	const app = document.getElementById("app");
	app?.appendChild(renderer.domElement);

	camera = new THREE.PerspectiveCamera(
		75,
		window.innerWidth / window.innerHeight,
		1,
		100000000,
	);
	camera.position.set(0, 2, 5);
	controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.dampingFactor = 0.25;
	controls.enableZoom = true;

	// On update, set the camera to the rendering camera
	controls.addEventListener("change", () => {
		if (renderingCamera !== camera) {
			renderingCamera = camera;
		}
	});

	orthoCamera = new THREE.OrthographicCamera(
		window.innerWidth / -2,
		window.innerWidth / 2,
		window.innerHeight / 2,
		window.innerHeight / -2,
		1,
		100000000,
	);

	renderingCamera = camera;

	resize();
	animate();
}

function animate() {
	requestAnimationFrame(animate);
	controls.update();
	renderer.render(scene, renderingCamera);
}

function resize() {
	const w = window.innerWidth;
	const h = window.innerHeight;
	renderer.setSize(w, h);
	camera.aspect = w / h;
	camera.updateProjectionMatrix();
}

function frameBox(box: THREE.Box3) {
	if (box.isEmpty()) return;

	const size = box.getSize(new THREE.Vector3());
	const center = box.getCenter(new THREE.Vector3());

	// Distance needed for the box to fit the vertical and horizontal FOV.
	const maxSize = Math.max(size.x, size.y, size.z);
	const fov = (camera.fov * Math.PI) / 180;
	const fitHeightDistance = maxSize / (2 * Math.tan(fov / 2));
	const fitWidthDistance = fitHeightDistance / camera.aspect;
	const distance = 1.2 * Math.max(fitHeightDistance, fitWidthDistance);

	// Keep the current viewing direction; just pull the camera back.
	const direction = camera.position.clone().sub(controls.target);
	if (direction.lengthSq() === 0) direction.set(0, 0, 1);
	direction.normalize();

	controls.target.copy(center);
	camera.position.copy(center).addScaledVector(direction, distance);

	// Fit clipping planes to the model's scale.
	camera.near = distance / 100;
	camera.far = distance * 100;
	camera.updateProjectionMatrix();

	controls.update();
}

function zoomAll() {
	frameBox(new THREE.Box3().setFromObject(modelContainer));
}

function zoomModel(model: THREE.Object3D) {
	frameBox(new THREE.Box3().setFromObject(model));
}

export function frameTopDownView() {
	const box = new THREE.Box3().setFromObject(modelContainer);
	if (box.isEmpty()) return;

	const size = box.getSize(new THREE.Vector3());
	const center = box.getCenter(new THREE.Vector3());

	// Set camera position directly above the center of the model container
	const distance = Math.max(size.x, size.y, size.z) * 1.5; // Adjust multiplier as needed
	camera.position.set(center.x, center.y + distance, center.z);
	camera.lookAt(center);

	// Fit clipping planes to the model's scale.
	camera.near = distance / 100;
	camera.far = distance * 100;
	camera.updateProjectionMatrix();

	controls.target.copy(center);
	controls.update();

	orthoCamera.position.set(center.x, center.y + distance, center.z);
	orthoCamera.lookAt(center);
	orthoCamera.left = (-distance * (window.innerWidth / window.innerHeight)) / 2;
	orthoCamera.right = (distance * (window.innerWidth / window.innerHeight)) / 2;
	orthoCamera.top = distance / 2;
	orthoCamera.bottom = -distance / 2;
	orthoCamera.updateProjectionMatrix();

	// For top-down view, switch to orthographic camera until orbit changes
	renderingCamera = orthoCamera;
}

export { camera, renderer, resize, zoomAll, zoomModel };

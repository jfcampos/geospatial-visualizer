import * as THREE from "three";

const scene = new THREE.Scene();

const modelContainer = new THREE.Object3D();
scene.add(modelContainer);

export function initScene() {
	scene.background = new THREE.Color(0x000000);

	const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
	scene.add(ambientLight);

	const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
	directionalLight.position.set(5, 10, 7.5);
	scene.add(directionalLight);

	const gridHelper = new THREE.GridHelper(100000, 100000);
	scene.add(gridHelper);
}
export { modelContainer, scene };

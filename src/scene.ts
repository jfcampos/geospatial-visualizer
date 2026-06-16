import * as THREE from "three";
import { type UTMCoordinates, UTMMesh } from "./UTMMesh";

const scene = new THREE.Scene();

const modelContainer = new THREE.Object3D();
modelContainer.name = "ModelContainer";
scene.add(modelContainer);

export function initScene() {
	scene.background = new THREE.Color(0xaaaaaa);

	const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
	scene.add(ambientLight);

	const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
	directionalLight.position.set(5, 10, 7.5);
	scene.add(directionalLight);

	const gridHelper = new THREE.GridHelper(10000, 10);
	scene.add(gridHelper);
}

export function addSceneMarker(utmPosition: UTMCoordinates) {
	console.log("Adding scene marker at UTM position:", utmPosition);
	const mesh = new UTMMesh(
		new THREE.BoxGeometry(0.5, 0.5, 0.5),
		new THREE.MeshNormalMaterial(),
	);
	mesh.utmOrigin.copy(utmPosition);
	mesh.add(new THREE.AxesHelper(100));

	modelContainer.add(mesh);
}

export { modelContainer, scene };

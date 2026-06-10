import * as THREE from "three";
import { initRenderPipeline } from "./renderPipeline";
import { initScene, scene } from "./scene";
import { initUI } from "./ui";

function init() {
	initScene();
	initRenderPipeline();
	initUI();

	const geometry = new THREE.BoxGeometry();
	const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
	const cube = new THREE.Mesh(geometry, material);
	scene.add(cube);
	cube.position.z = -5;
}

window.onload = init;

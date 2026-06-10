import * as THREE from "three";
import { loadModels } from "./modelLoader";
import {
	initRenderPipeline,
	renderer,
	zoomAll,
	resize,
} from "./renderPipeline";
import { initScene, scene } from "./scene";
import { initUI } from "./ui";

function init() {
	initScene();
	initRenderPipeline();

	loadModels(import.meta.env.VITE_MODELS.split(",")).then(() => {
		initUI();
		//zoomAll();
	});

	const geometry = new THREE.BoxGeometry();
	const material = new THREE.MeshNormalMaterial();
	const cube = new THREE.Mesh(geometry, material);
	scene.add(cube);
	cube.position.z = -5;

	window.addEventListener("resize", resize);

	window.scene = scene; // debug
}

window.onload = init;

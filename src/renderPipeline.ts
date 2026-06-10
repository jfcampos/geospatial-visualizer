import * as THREE from "three";
import { camera, scene } from "./scene";

const renderer = new THREE.WebGLRenderer();

export function initRenderPipeline() {
	renderer.setSize(window.innerWidth, window.innerHeight);
	const app = document.getElementById("app");
	app?.appendChild(renderer.domElement);

	animate();
}

function animate() {
	requestAnimationFrame(animate);
	renderer.render(scene, camera);
}

export { renderer };

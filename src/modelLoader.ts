import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { modelContainer } from "./scene";

const loadingManager = new THREE.LoadingManager();
const loader = new OBJLoader(loadingManager);
loadingManager.onStart = () => {
	console.log(`Started loading`);
};
loadingManager.onError = (url) => {
	console.error(`Error loading: ${url}`);
};

export function loadModels(modelUrls: string[]) {
	return new Promise<void>((resolve) => {
		loadingManager.onLoad = () => {
			console.log("All models loaded");
			resolve();
		};

		// Validate urls
		let i = 0;
		for (const url of modelUrls) {
			if (!url.endsWith(".obj")) {
				console.warn(`Skipping invalid model URL: ${url}`);
				continue;
			}

			loader.load(url, (object) => {
				object.traverse((child) => {
					if ((child as THREE.Mesh).isMesh) {
						const mesh = child as THREE.Mesh;
						mesh.material = new THREE.MeshNormalMaterial();
						mesh.geometry.computeBoundingBox();
						if (mesh.name === "") {
							mesh.name = `Model_${i++}`;
						}
						mesh.add(new THREE.AxesHelper(100));
						modelContainer.add(mesh);
						console.log(`Model added to scene(${mesh.name}): ${url}`, object);
						console.log(`Model bounding box:`, mesh.geometry.boundingBox);
					}
				});
			});
			console.log("Loading model:", url);
		}
	});
}

export { loadingManager };

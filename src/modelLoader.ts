import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { modelContainer } from "./scene";
import { UTMMesh } from "./UTMMesh";

const loadingManager = new THREE.LoadingManager();
const loader = new OBJLoader(loadingManager);

loadingManager.onStart = () => {
	console.log(`Started loading`);
};
loadingManager.onError = (url) => {
	console.error(`Error loading: ${url}`);
};

export function loadModels(modelUrls: string[]): Promise<UTMMesh[]> {
	return new Promise<UTMMesh[]>((resolve) => {
		const models: UTMMesh[] = [];
		loadingManager.onLoad = () => {
			console.log("All models loaded");
			resolve(models);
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
						const material = new THREE.MeshBasicMaterial({
							color: 0xffffff,
							//wireframe: true,
						});

						const utmMesh = new UTMMesh(mesh.geometry, material);
						utmMesh.name = mesh.name || `Model_${i++}`;

						modelContainer.add(utmMesh);
						models.push(utmMesh);
						console.log(
							`Model added to scene(${utmMesh.name}): ${url}`,
							object,
						);
						console.log(`Model bounding box:`, utmMesh.geometry.boundingBox);
					}
				});
			});
			console.log("Loading model:", url);
		}
	});
}

export { loadingManager };

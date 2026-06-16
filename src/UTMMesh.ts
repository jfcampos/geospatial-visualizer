import * as THREE from "three";

import config from "./config";

/**
 * Represents UTM Coordinates and it's the core of translating between scene and UTM coordinates.
 * x: Easting, y: Northing, z: Altitude
 */
export class UTMCoordinates extends THREE.Vector3 {
	fromSceneCoordinates(scenePosition: THREE.Vector3): UTMCoordinates {
		if (config.MODELS_UP_AXIS === "Z") {
			scenePosition = new THREE.Vector3(
				scenePosition.x,
				-scenePosition.z,
				scenePosition.y,
			);
		}

		this.copy(scenePosition).add(sceneUTMOffset).add(globalUTMOffset);
		return this;
	}

	toSceneCoordinates(): THREE.Vector3 {
		const v = new THREE.Vector3();
		v.copy(this).sub(sceneUTMOffset).sub(globalUTMOffset);

		if (config.MODELS_UP_AXIS === "Z") {
			v.set(v.x, v.z, -v.y);
		}

		return v;
	}
}

export const sceneUTMOffset: UTMCoordinates = new UTMCoordinates();

export const globalUTMOffset: UTMCoordinates = new UTMCoordinates(
	config.GLOBAL_UTM_OFFSET[0],
	config.GLOBAL_UTM_OFFSET[1],
	config.GLOBAL_UTM_OFFSET[2],
);

/**
 * Extension of THREE.Mesh that includes UTM coordinates and handles translation between UTM and scene coordinates.
 */
export class UTMMesh extends THREE.Mesh {
	utmOrigin: UTMCoordinates = new UTMCoordinates();
	offsetNeedUpdate: boolean = true;

	constructor(geometry: THREE.BufferGeometry, material: THREE.Material) {
		super(geometry, material);

		geometry.computeBoundingBox();
		const box = geometry.boundingBox;
		if (!box) {
			console.warn(`Invalid geometry. Bounding box could not be computed.`);
			return;
		}
		const center = box.getCenter(new THREE.Vector3());

		if (center) {
			this.utmOrigin.copy(center);
			geometry.translate(-center.x, -center.y, -center.z);
		}

		// Rotate
		if (config.MODELS_UP_AXIS === "Z") {
			const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
			geometry.applyMatrix4(m);
		}
	}

	updateMatrixWorld(force?: boolean): void {
		if (this.offsetNeedUpdate || force) {
			this.offsetNeedUpdate = false;
			this.position.copy(this.utmOrigin.toSceneCoordinates());
		}

		super.updateMatrixWorld(force);
	}
}

/**
 * Initializes the scene UTM offset to the base of the bounding box of all UTMMesh instances in the scene.
 * @param models List of UTM meshes in the scene
 */
export function initSceneUTMOffset(models: UTMMesh[]) {
	// If we don't have a global offset, set the scene offset to the base of all models loaded
	if (globalUTMOffset.equals(new UTMCoordinates(0, 0, 0))) {
		const box = new THREE.Box3();
		models.forEach((child) => {
			if (child instanceof UTMMesh) {
				box.expandByPoint(child.utmOrigin);
			}
		});
		if (!box.isEmpty()) {
			sceneUTMOffset.copy(box.min);
			console.log("Scene UTM offset initialized to:", sceneUTMOffset);
		}
	}
}

/**
 * Marks all UTMMesh instances in the scene as needing their offsets updated.
 * @param models List of UTMMeshes in the scene
 */
export function makeModelOffsetsDirty(models: UTMMesh[]) {
	models.forEach((child) => {
		if (child instanceof UTMMesh) {
			child.offsetNeedUpdate = true;
		}
	});
}

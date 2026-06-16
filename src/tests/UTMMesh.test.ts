import * as THREE from "three";
import { beforeEach, describe, expect, it } from "vitest";
import config from "../config";
import {
	globalUTMOffset,
	initSceneUTMOffset,
	makeModelOffsetsDirty,
	sceneUTMOffset,
	UTMCoordinates,
	UTMMesh,
} from "../UTMMesh";

/**
 * config.MODELS_UP_AXIS and the offsets are read at call time, so tests just
 * mutate them directly. Reset to defaults before each test.
 */
beforeEach(() => {
	config.MODELS_UP_AXIS = "Y";
	sceneUTMOffset.set(0, 0, 0);
	globalUTMOffset.set(0, 0, 0);
});

const material = () => new THREE.MeshBasicMaterial();

describe("UTMCoordinates conversions (Y-up, identity axis)", () => {
	it("subtracts both offsets, no axis change", () => {
		sceneUTMOffset.set(100, 200, 300);
		globalUTMOffset.set(1, 2, 3);

		const scene = new UTMCoordinates(111, 222, 333).toSceneCoordinates();

		expect(scene.x).toBeCloseTo(10); // 111 - 100 - 1
		expect(scene.y).toBeCloseTo(20); // 222 - 200 - 2
		expect(scene.z).toBeCloseTo(30); // 333 - 300 - 3
	});

	it("round-trips scene -> UTM -> scene with both offsets", () => {
		sceneUTMOffset.set(1000, 2000, 3000);
		globalUTMOffset.set(10, 20, 30);

		const scene = new THREE.Vector3(10, 20, 30);
		const back = new UTMCoordinates()
			.fromSceneCoordinates(scene)
			.toSceneCoordinates();

		expect(back.x).toBeCloseTo(scene.x);
		expect(back.y).toBeCloseTo(scene.y);
		expect(back.z).toBeCloseTo(scene.z);
	});
});

describe("UTMCoordinates conversions (Z-up axis swap)", () => {
	beforeEach(() => {
		config.MODELS_UP_AXIS = "Z";
	});

	it("maps UTM (E,N,A) -> scene (E, A, -N)", () => {
		// easting=5, northing=7, altitude=9
		const scene = new UTMCoordinates(5, 7, 9).toSceneCoordinates();

		expect(scene.x).toBeCloseTo(5); // easting  -> x
		expect(scene.y).toBeCloseTo(9); // altitude -> y
		expect(scene.z).toBeCloseTo(-7); // -northing -> z
	});

	it("applies offsets before the axis swap", () => {
		sceneUTMOffset.set(1, 2, 3);

		// w = (10, 10, 10) before swap -> (10, 10, -10) after
		const scene = new UTMCoordinates(11, 12, 13).toSceneCoordinates();

		expect(scene.x).toBeCloseTo(10);
		expect(scene.y).toBeCloseTo(10);
		expect(scene.z).toBeCloseTo(-10);
	});

	it("fromSceneCoordinates is the exact inverse (round-trips real UTM magnitudes)", () => {
		sceneUTMOffset.set(690000, 4183000, 700);
		globalUTMOffset.set(10, 20, 30);

		const original = new UTMCoordinates(691220, 4184041, 800);
		const scene = original.toSceneCoordinates();
		const back = new UTMCoordinates().fromSceneCoordinates(scene);

		expect(back.x).toBeCloseTo(original.x);
		expect(back.y).toBeCloseTo(original.y);
		expect(back.z).toBeCloseTo(original.z);
	});
});

describe("UTMMesh constructor", () => {
	it("captures the raw center as utmOrigin and recenters geometry to the origin", () => {
		const geometry = new THREE.BoxGeometry(2, 2, 2);
		geometry.translate(100, 200, 300); // center now off-origin

		const mesh = new UTMMesh(geometry, material());

		expect(mesh.utmOrigin).toBeInstanceOf(UTMCoordinates);
		expect(mesh.utmOrigin.x).toBeCloseTo(100);
		expect(mesh.utmOrigin.y).toBeCloseTo(200);
		expect(mesh.utmOrigin.z).toBeCloseTo(300);
		expect(mesh.offsetNeedUpdate).toBe(true);

		geometry.computeBoundingBox();
		const center = geometry.boundingBox?.getCenter(new THREE.Vector3());
		expect(center?.x).toBeCloseTo(0);
		expect(center?.y).toBeCloseTo(0);
		expect(center?.z).toBeCloseTo(0);
	});

	it("keeps utmOrigin in raw (unrotated) UTM for Z-up", () => {
		config.MODELS_UP_AXIS = "Z";
		const geometry = new THREE.BoxGeometry(1, 1, 1);
		geometry.translate(691220, 4184041, 800);

		const mesh = new UTMMesh(geometry, material());

		expect(mesh.utmOrigin.x).toBeCloseTo(691220);
		expect(mesh.utmOrigin.y).toBeCloseTo(4184041);
		expect(mesh.utmOrigin.z).toBeCloseTo(800);
	});

	it("rotates geometry Z-up -> Y-up (swaps the y/z extents)", () => {
		config.MODELS_UP_AXIS = "Z";
		const geometry = new THREE.BoxGeometry(2, 4, 6); // x=2, y=4, z=6

		const mesh = new UTMMesh(geometry, material());

		mesh.geometry.computeBoundingBox();
		const size = mesh.geometry.boundingBox?.getSize(new THREE.Vector3());
		expect(size?.x).toBeCloseTo(2);
		expect(size?.y).toBeCloseTo(6); // was z
		expect(size?.z).toBeCloseTo(4); // was y
	});
});

describe("UTMMesh.updateMatrixWorld", () => {
	it("positions the mesh at the converted scene coords (Z-up) and consumes the dirty flag", () => {
		config.MODELS_UP_AXIS = "Z";
		const mesh = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		mesh.utmOrigin.set(110, 220, 330);
		sceneUTMOffset.set(100, 200, 300);

		mesh.updateMatrixWorld(); // flag is set, no force needed

		// w = (10, 20, 30) -> Z-up scene = (10, 30, -20)
		expect(mesh.position.x).toBeCloseTo(10);
		expect(mesh.position.y).toBeCloseTo(30);
		expect(mesh.position.z).toBeCloseTo(-20);
		expect(mesh.offsetNeedUpdate).toBe(false);
	});

	it("does not reposition on a non-forced update once the dirty flag is consumed", () => {
		const mesh = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		mesh.utmOrigin.set(10, 10, 10);
		mesh.updateMatrixWorld(); // consumes the flag, positions at (10,10,10)
		expect(mesh.offsetNeedUpdate).toBe(false);

		mesh.utmOrigin.set(20, 20, 20); // change origin after the flag is off
		mesh.updateMatrixWorld(); // no force -> must NOT reposition

		expect(mesh.position.x).toBeCloseTo(10);
		expect(mesh.position.y).toBeCloseTo(10);
		expect(mesh.position.z).toBeCloseTo(10);
	});

	it("repositions on a forced update even after the flag is consumed (force bypasses the flag)", () => {
		const mesh = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		mesh.utmOrigin.set(10, 10, 10);
		mesh.updateMatrixWorld();
		expect(mesh.offsetNeedUpdate).toBe(false);

		mesh.utmOrigin.set(20, 20, 20);
		mesh.updateMatrixWorld(true); // force -> repositions despite the consumed flag

		expect(mesh.position.x).toBeCloseTo(20);
	});

	it("repositions on a non-forced update again after makeModelOffsetsDirty", () => {
		const mesh = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		mesh.utmOrigin.set(10, 10, 10);
		mesh.updateMatrixWorld();
		expect(mesh.offsetNeedUpdate).toBe(false);

		makeModelOffsetsDirty([mesh]);
		expect(mesh.offsetNeedUpdate).toBe(true);

		sceneUTMOffset.set(1, 1, 1);
		mesh.updateMatrixWorld(); // no force, but flag is dirty again
		expect(mesh.position.x).toBeCloseTo(9); // 10 - 1 (Y-up)
	});
});

describe("initSceneUTMOffset", () => {
	it("sets sceneUTMOffset to the per-component minimum of the model origins", () => {
		const m1 = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		m1.utmOrigin.set(10, 50, 30);
		const m2 = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		m2.utmOrigin.set(40, 20, 60);

		initSceneUTMOffset([m1, m2]);

		expect(sceneUTMOffset.x).toBeCloseTo(10);
		expect(sceneUTMOffset.y).toBeCloseTo(20);
		expect(sceneUTMOffset.z).toBeCloseTo(30);
	});

	it("leaves sceneUTMOffset untouched for an empty model list", () => {
		initSceneUTMOffset([]);

		expect(sceneUTMOffset.equals(new THREE.Vector3(0, 0, 0))).toBe(true);
	});

	it("does nothing when a global UTM offset is configured", () => {
		globalUTMOffset.set(100, 200, 300);

		const mesh = new UTMMesh(new THREE.BoxGeometry(1, 1, 1), material());
		mesh.utmOrigin.set(10, 20, 30);

		initSceneUTMOffset([mesh]);

		expect(sceneUTMOffset.equals(new THREE.Vector3(0, 0, 0))).toBe(true);
	});
});

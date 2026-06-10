import * as THREE from "three";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { modelContainer, scene } from "./scene";
import { camera, zoomAll } from "./renderPipeline";
export function initUI() {
	const gui = new GUI({ title: "Controls" });

	// Place the panel on the left instead of lil-gui's default top-right.
	gui.domElement.style.left = "0px";
	gui.domElement.style.right = "auto";

	modelContainer.children.forEach((child) => {
		console.log("Adding controls for model:", child);
		const folder = gui.addFolder(child.name);

		folder.add(child, "visible").name("Visible");

		const boxHelper = new THREE.BoxHelper(child, 0xffff00);
		boxHelper.visible = false;
		scene.add(boxHelper);
		const helperState = { boxHelper: false };
		folder
			.add(helperState, "boxHelper")
			.name("Box Helper")
			.onChange((v: boolean) => {
				boxHelper.visible = v;
			});

		folder.add(child.position, "x", -10, 10).name("Position X");
		folder.add(child.position, "y", -10, 10).name("Position Y");
		folder.add(child.position, "z", -10, 10).name("Position Z");
		folder.add(child.rotation, "x", 0, Math.PI * 2).name("Rotation X");
		folder.add(child.rotation, "y", 0, Math.PI * 2).name("Rotation Y");
		folder.add(child.rotation, "z", 0, Math.PI * 2).name("Rotation Z");
	});

	gui.add(camera.position, "x").name("Camera X").listen().disable();
	gui.add(camera.position, "y").name("Camera Y").listen().disable();
	gui.add(camera.position, "z").name("Camera Z").listen().disable();

	const actions = {
		buttonA: () => console.log("Button A clicked"),
		buttonB: () => console.log("Button B clicked"),
		zoomAll: () => zoomAll(),
	};

	gui.add(actions, "buttonA").name("Button A");
	gui.add(actions, "buttonB").name("Button B");
	gui.add(actions, "zoomAll").name("Zoom All");

	return gui;
}

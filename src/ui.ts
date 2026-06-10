import { GUI } from "three/addons/libs/lil-gui.module.min.js";

export function initUI() {
	const gui = new GUI({ title: "Controls" });

	// Place the panel on the left instead of lil-gui's default top-right.
	gui.domElement.style.left = "0px";
	gui.domElement.style.right = "auto";

	const actions = {
		buttonA: () => console.log("Button A clicked"),
		buttonB: () => console.log("Button B clicked"),
	};

	gui.add(actions, "buttonA").name("Button A");
	gui.add(actions, "buttonB").name("Button B");

	return gui;
}

import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { frameTopDownView, zoomAll, zoomModel } from "./renderPipeline";
import { addSceneMarker, modelContainer } from "./scene";
import {
	makeModelOffsetsDirty,
	sceneUTMOffset,
	UTMCoordinates,
	type UTMMesh,
} from "./UTMMesh";

export const uiUTMOffset = { x: 0, y: 0, z: 0 };

export function initUI() {
	const gui = new GUI({ title: "Controls" });

	// Place the panel on the left instead of lil-gui's default top-right.
	gui.domElement.style.left = "0px";
	gui.domElement.style.right = "auto";

	const zoomActions: { [key: string]: () => void } = {};

	modelContainer.children.forEach((child) => {
		console.log("Adding controls for model:", child);
		const folder = gui.addFolder(child.name);

		folder.add(child, "visible").name("Visible");

		// Add zoom in button
		zoomActions[child.name] = () => {
			zoomModel(child);
		};
		folder.add(zoomActions, child.name).name("Zoom To Model");
	});

	const utmOffsetFolder = gui.addFolder("Scene UTM Offset");

	// Initalize the uiUTMOffset with the initialized sceneUTMOffset values
	uiUTMOffset.x = sceneUTMOffset.x;
	uiUTMOffset.y = sceneUTMOffset.y;
	uiUTMOffset.z = sceneUTMOffset.z;

	utmOffsetFolder.add(uiUTMOffset, "x").name("UTM Offset X").listen();
	utmOffsetFolder.add(uiUTMOffset, "y").name("UTM Offset Y").listen();
	utmOffsetFolder.add(uiUTMOffset, "z").name("UTM Offset Z").listen();

	// General folder
	const generalFolder = gui.addFolder("General");

	const actions = {
		setUtmOffset: () => {
			console.log("Setting scene UTM offset to:", uiUTMOffset);
			sceneUTMOffset.set(uiUTMOffset.x, uiUTMOffset.y, uiUTMOffset.z);
			makeModelOffsetsDirty(modelContainer.children as UTMMesh[]);
		},
		topDownView: () => frameTopDownView(),
		zoomAll: () => zoomAll(),
	};

	utmOffsetFolder.add(actions, "setUtmOffset").name("Set");
	generalFolder.add(actions, "topDownView").name("Top Down View");
	generalFolder.add(actions, "zoomAll").name("Zoom All");

	// Marker folder
	const marketPosition = { x: 691220.11, y: 4184041.77, z: 800 };
	const markerFolder = gui.addFolder("Scene Markers");
	markerFolder.add(marketPosition, "x").name("Marker X");
	markerFolder.add(marketPosition, "y").name("Marker Y");
	markerFolder.add(marketPosition, "z").name("Marker Z");
	markerFolder
		.add(
			{
				addMarker: () => {
					addSceneMarker(
						new UTMCoordinates(
							marketPosition.x,
							marketPosition.y,
							marketPosition.z,
						),
					);
				},
			},
			"addMarker",
		)
		.name("Add Marker");

	return gui;
}

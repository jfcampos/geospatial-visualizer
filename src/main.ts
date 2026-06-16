import config from "./config";
import { loadModels } from "./modelLoader";
import { initRenderPipeline, resize, zoomAll } from "./renderPipeline";
import { initScene } from "./scene";
import {
	initSceneUTMOffset,
	makeModelOffsetsDirty,
	type UTMMesh,
} from "./UTMMesh";
import { initUI } from "./ui";

function init() {
	initScene();
	initRenderPipeline();

	loadModels(config.MODELS_URLS).then((models: UTMMesh[]) => {
		initSceneUTMOffset(models);
		makeModelOffsetsDirty(models);
		initUI();
		// Wait a frame before setting the camera
		setTimeout(() => {
			zoomAll();
		}, 0);
	});

	window.addEventListener("resize", resize);
}

window.onload = init;

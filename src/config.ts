const MODELS_UP_AXIS = import.meta.env.VITE_MODELS_UP_AXIS || "Y";
const MODELS_URLS = (import.meta.env.VITE_MODELS || "").split(",");
const GLOBAL_UTM_OFFSET = (import.meta.env.VITE_GLOBAL_UTM_OFFSET || "0,0,0")
	.split(",")
	.map(Number) as [number, number, number];
const config = {
	MODELS_UP_AXIS,
	MODELS_URLS,
	GLOBAL_UTM_OFFSET,
};
export default config;

import { httpRequestDuration } from "../config/promethrus.js";

const metrics = {
	requestCount: {},
	errorCount: {},
	durations: {},
};

let lag = 0; //in ms
let lastChecked = 0;

setInterval(() => {
	const now = Date.now();
	lag = now - lastChecked - 1000;
	lastChecked = now;
}, 1000);

export const trackMetrics = (req, res, next) => {
	const start = Date.now();

	res.on("finish", () => {
		const key = `${req.method} ${req.path}`;

		const duration = Date.now() - start;
		metrics.requestCount[key] = (metrics.requestCount[key] || 0) + 1;
		metrics.durations[key] = metrics.durations[key] || [];
		metrics.durations[key].push(duration);

		if (res.statusCode >= 500) {
			metrics.errorCount[key] = (metrics.errorCount[key] || 0) + 1;
		}
	});

	next();
};

export const prometheusMiddleware = (req, res, next) => {
	const start = Date.now();

	res.on("finish", () => {
		const method = req.method;
		const route = req.route ? req.route.path : req.path;
		const code = res.statusCode;
		const duration = Date.now() - start;
		httpRequestDuration.observe({ method, route, code }, duration / 1000); // Convert to seconds
	});

	next();
};

export const getMetrics = () => {
	return { metrics, lag };
};

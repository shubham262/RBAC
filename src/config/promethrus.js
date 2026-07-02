import client from "prom-client";
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
	name: "metric_name",
	help: "metric_help",
	labelNames: ["method", "route", "code"],
	buckets: [0.1, 5, 15, 50, 100, 500],
});

export { register, httpRequestDuration };

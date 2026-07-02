import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { handleMongoDbConnection } from "./src/config/index.js";
import authRoutes from "./src/routes/index.js";
import {
	prometheusMiddleware,
	trackMetrics,
} from "./src/middleware/metrics.js";
const app = express();

await handleMongoDbConnection();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(trackMetrics);
app.use(prometheusMiddleware);
app.use("/api/auth", authRoutes);

app.listen(3001, () => {
	console.log("Server started at port 3001");
});

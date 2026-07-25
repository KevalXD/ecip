import express from "express";
import morgan from "morgan";

import env from "./config/env.js";
import logger from "./config/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import notFound from "./middleware/notfound.js";
import requestId from "./middleware/requestId.js";
import security from "./middleware/security.js";
import routes from "./routes/index.js";

const app = express();

app.disable("x-powered-by");

app.use(requestId);

app.use(security);

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "ECIP Backend",
    status: "Healthy",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

app.use("/", routes);

app.use(notFound);

app.use(errorHandler);

logger.info("Express application initialized.");

export default app;
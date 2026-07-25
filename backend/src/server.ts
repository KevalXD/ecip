import dotenv from "dotenv";
import http from "http";

import app from "./app.js";

dotenv.config({ quiet: true });

const PORT = Number(process.env.PORT) || 5000;

const server = http.createServer(app);

server.listen(PORT, () => {
  console.log(`
===================================================
🚀 ECIP Backend Started Successfully
---------------------------------------------------
Environment : ${process.env.NODE_ENV || "development"}
Port        : ${PORT}
Health URL  : http://localhost:${PORT}/health
===================================================
`);
});

/*
 * Graceful Shutdown
 */
const shutdown = () => {
  console.log("\nShutting down ECIP Backend...");

  server.close(() => {
    console.log("Server stopped.");
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);

process.on("SIGTERM", shutdown);
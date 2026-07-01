import "dotenv/config";
import { connectDB } from "./config/db.js";
import { logger } from "./utils/logger.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
    });
  })
  .catch((error) => {
    logger.error("Failed to start server:", error.message);
    process.exit(1);
  });

// Graceful shutdown
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection:", reason);
});

process.on("SIGTERM", () => {
  logger.info("SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});

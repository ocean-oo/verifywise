import express from "express";
import rateLimit from "express-rate-limit";
const router = express.Router();

import authenticateJWT from "../middleware/auth.middleware";
import {
  getAllWebhookIntegrations,
  getWebhookIntegrationById,
  getWebhooksByEntityType,
  createWebhookIntegration,
  updateWebhookIntegration,
  deleteWebhookIntegration,
  activateWebhookIntegration,
  deactivateWebhookIntegration,
  testWebhookIntegration,
  getWebhookExecutionLogs,
  getWebhookExecutionStats,
  getWebhookVariablesByEntityType,
} from "../controllers/webhookIntegration.ctrl";

// Rate limiter for expensive routes
const createWebhookLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 20, // limit each IP to 20 create requests per hour
  message: {
    error:
      "Too many webhook creation requests from this IP, please try again after an hour.",
  },
});

const testWebhookLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes window
  max: 10, // limit each IP to 10 test requests per 5 minutes
  message: {
    error:
      "Too many webhook test requests from this IP, please try again after 5 minutes.",
  },
});

// GET requests - Webhook Integrations
router.get("/", authenticateJWT, getAllWebhookIntegrations);
router.get("/:id", authenticateJWT, getWebhookIntegrationById);
router.get(
  "/entity-type/:entityType",
  authenticateJWT,
  getWebhooksByEntityType
);

// GET requests - Execution Logs & Stats
router.get("/:id/logs", authenticateJWT, getWebhookExecutionLogs);
router.get("/:id/stats", authenticateJWT, getWebhookExecutionStats);

// GET requests - Variables
router.get(
  "/variables/:entityType",
  authenticateJWT,
  getWebhookVariablesByEntityType
);

// POST requests
router.post(
  "/",
  authenticateJWT,
  createWebhookLimiter,
  createWebhookIntegration
);
router.post(
  "/:id/test",
  authenticateJWT,
  testWebhookLimiter,
  testWebhookIntegration
);
router.post("/:id/activate", authenticateJWT, activateWebhookIntegration);
router.post("/:id/deactivate", authenticateJWT, deactivateWebhookIntegration);

// PATCH requests
router.patch("/:id", authenticateJWT, updateWebhookIntegration);

// DELETE requests
router.delete("/:id", authenticateJWT, deleteWebhookIntegration);

export default router;

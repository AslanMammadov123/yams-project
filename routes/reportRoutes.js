import express from "express";
import { showReports } from "../controllers/reportController.js";
import { requireRole } from "../middleware/auth.js";

const router = express.Router();
router.get("/", requireRole("admin"), showReports);

export default router;

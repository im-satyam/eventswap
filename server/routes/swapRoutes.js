import express from "express";
import { getSwappableSlots, requestSwap, respondSwap } from "../controllers/swapController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/swappable-slots", auth, getSwappableSlots);
router.post("/swap-request", auth, requestSwap);
router.post("/swap-response/:id", auth, respondSwap);

export default router;

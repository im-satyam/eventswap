import express from "express";
import { createEvent, getMyEvents, updateEvent, deleteEvent } from "../controllers/eventController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", auth, createEvent);
router.get("/", auth, getMyEvents);
router.patch("/:id/status", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;

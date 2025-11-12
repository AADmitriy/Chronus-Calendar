import {Router} from "express";
import express from "express";
import path from "path";
import authRoutes from "./auth.js";
import calendarRoutes from "./calendarRouter.js";
import usersRoutes from "./users.js";


const __dirname = path.resolve();

/**
 * root API router
 * @type {Router}
 */

const router = Router();
router.use("/auth", authRoutes);
router.use("/calendar", calendarRoutes);
router.use("/users", usersRoutes);
// router.use("/upload", express.static(path.join(__dirname, "src/backend/upload")));





export default router;
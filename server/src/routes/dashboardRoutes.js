import e from "express";
import { AuthMiddleware, isAdmin } from "../middleware/authMiddleware.js";
import { getDashboardStats } from "../controllers/dashboardController.js";



export const dashboardRoutes = e.Router()

dashboardRoutes.get("/admin/dashboard", AuthMiddleware, isAdmin, getDashboardStats)
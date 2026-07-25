import { Router } from "express";

import artifactRoutes from "../modules/artifact/routes.js";
import businessObjectRoutes from "../modules/business-object/routes.js";

const router = Router();

router.use("/business-objects", businessObjectRoutes);
router.use("/artifacts", artifactRoutes);

export default router;

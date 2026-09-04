import { Router } from "express";

import artifactRoutes from "../modules/artifact/routes.js";
import businessObjectRoutes from "../modules/business-object/routes.js";
import entityRoutes from "../modules/extraction/routes.js";

const router = Router();

router.use("/business-objects/:businessObjectId/entities", entityRoutes);
router.use("/business-objects", businessObjectRoutes);
router.use("/artifacts", artifactRoutes);

export default router;

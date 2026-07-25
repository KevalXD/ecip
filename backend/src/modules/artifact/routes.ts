import { Router } from "express";

import validate from "../../middleware/validate.js";
import {
  createArtifact,
  deleteArtifact,
  getArtifact,
  listArtifacts,
  updateArtifact
} from "./controller.js";
import {
  createArtifactSchema,
  getArtifactSchema,
  listArtifactsSchema,
  updateArtifactSchema
} from "./schema.js";

const router = Router();

router.post("/", validate(createArtifactSchema), createArtifact);
router.get("/", validate(listArtifactsSchema), listArtifacts);
router.get("/:id", validate(getArtifactSchema), getArtifact);
router.patch("/:id", validate(updateArtifactSchema), updateArtifact);
router.delete("/:id", validate(getArtifactSchema), deleteArtifact);

export default router;

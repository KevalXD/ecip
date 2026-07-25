import { Router } from "express";

import validate from "../../middleware/validate.js";
import {
  createBusinessObject,
  deleteBusinessObject,
  getBusinessObject,
  listBusinessObjects,
  updateBusinessObject
} from "./controller.js";
import {
  createBusinessObjectSchema,
  getBusinessObjectSchema,
  listBusinessObjectsSchema,
  updateBusinessObjectSchema
} from "./schema.js";

const router = Router();

router.post("/", validate(createBusinessObjectSchema), createBusinessObject);
router.get("/", validate(listBusinessObjectsSchema), listBusinessObjects);
router.get("/:id", validate(getBusinessObjectSchema), getBusinessObject);
router.patch("/:id", validate(updateBusinessObjectSchema), updateBusinessObject);
router.delete("/:id", validate(getBusinessObjectSchema), deleteBusinessObject);

export default router;

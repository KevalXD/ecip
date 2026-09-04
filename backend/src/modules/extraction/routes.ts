import { Router } from "express";

import validate from "../../middleware/validate.js";
import { listEntitiesForBusinessObject } from "./entity-query.controller.js";
import { listEntitiesForBusinessObjectSchema } from "./schema.js";

// mergeParams is required here: this router is mounted at
// "/business-objects/:businessObjectId/entities" in routes/index.ts, and
// without mergeParams: true, req.params.businessObjectId would not be
// visible inside this sub-router (Express scopes params to the router
// that declared them by default).
const router = Router({ mergeParams: true });

router.get("/", validate(listEntitiesForBusinessObjectSchema), listEntitiesForBusinessObject);

export default router;

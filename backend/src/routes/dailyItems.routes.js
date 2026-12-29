import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  createStore,
  getStores,
  getStoreDetails,
  saveDailyItems,
  recordPayment,
  deleteEntry,
} from "../controllers/dailyItems.controller.js";

const router = Router();

router.use(protect);

router.post("/stores", createStore);

router.get("/stores", getStores);

router.get("/stores/:storeId", getStoreDetails);

router.put(
  "/stores/:storeId/days/:date",
  saveDailyItems
);

router.post(
  "/stores/:storeId/payments",
  recordPayment
);

router.delete(
  "/stores/:storeId/entries/:entryId",
  deleteEntry
);

export default router;
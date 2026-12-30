import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  createDebt,
  getDebts,
  getDebt,
  updateDebt,
  removeDebt,
  recordPayment,
  updatePayment,
  removePayment,
  settleDebt,
} from "../controllers/debt.controller.js";

const router = Router();

router.use(protect);

router.get("/", getDebts);
router.post("/", createDebt);

router.get("/:debtId", getDebt);
router.patch("/:debtId", updateDebt);
router.delete("/:debtId", removeDebt);

router.post(
  "/:debtId/payments",
  recordPayment
);

router.patch(
  "/:debtId/payments/:paymentId",
  updatePayment
);

router.delete(
  "/:debtId/payments/:paymentId",
  removePayment
);

router.post(
  "/:debtId/settle",
  settleDebt
);

export default router;


import { Router } from "express";

import {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
  getTransactionOptions,
} from "../controllers/transaction.controller.js";

import {
  createTransactionSchema,
  updateTransactionSchema,
} from "../validators/transaction.validator.js";

import {
  protect,
} from "../middleware/auth.middleware.js";

import validate from "../middleware/validate.js";

const router = Router();

// All transaction routes require authentication
router.use(protect);

// Transaction categories and payment methods
router.get("/options", getTransactionOptions);

// Create and list transactions
router
  .route("/")
  .get(getTransactions)
  .post(
    validate(createTransactionSchema),
    createTransaction
  );

// Individual transaction operations
router
  .route("/:id")
  .get(getTransaction)
  .patch(
    validate(updateTransactionSchema),
    updateTransaction
  )
  .delete(deleteTransaction);

export default router;

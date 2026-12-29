
import mongoose from "mongoose";
import { categoriesFor } from "../finance/categories.js";

import Transaction from "../models/Transaction.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  transactionQuerySchema,
} from "../validators/transaction.validator.js";

import {
  PAYMENT_METHODS,
} from "../constants/transaction.constants.js";

function validateId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid transaction ID", 400);
  }
}

function escapeRegex(value) {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
}

// Create transaction
export const createTransaction = asyncHandler(
  async (req, res) => {
    const { amount, ...data } = req.body;
    const categories = await categoriesFor(req.user._id);
    if (!categories[data.type].includes(data.category)) {
      throw new AppError("Invalid category for transaction type", 400);
    }

    const transaction = await Transaction.create({
      ...data,
      amountInPaise: Math.round(amount * 100),
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Transaction added successfully",
      transaction,
    });
  }
);

// Get all user transactions
export const getTransactions = asyncHandler(
  async (req, res) => {
    const result =
      transactionQuerySchema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction filters",
        errors: result.error.issues,
      });
    }

    const {
      page,
      limit,
      type,
      category,
      paymentMethod,
      search,
      startDate,
      endDate,
      sort,
    } = result.data;

    const filter = {
      user: req.user._id,
    };

    if (type) filter.type = type;

    if (category) filter.category = category;

    if (paymentMethod) {
      filter.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        filter.date.$gte = startDate;
      }

      if (endDate) {
        filter.date.$lte = endDate;
      }
    }

    if (search) {
      const pattern = escapeRegex(search);

      filter.$or = [
        {
          title: {
            $regex: pattern,
            $options: "i",
          },
        },
        {
          category: {
            $regex: pattern,
            $options: "i",
          },
        },
        {
          notes: {
            $regex: pattern,
            $options: "i",
          },
        },
      ];
    }

    const sortOptions = {
      newest: { date: -1, _id: -1 },
      oldest: { date: 1, _id: 1 },
      highest: { amountInPaise: -1, _id: -1 },
      lowest: { amountInPaise: 1, _id: 1 },
    };

    const skip = (page - 1) * limit;

    const [transactions, total, summary] =
      await Promise.all([
        Transaction.find(filter)
          .sort(sortOptions[sort])
          .skip(skip)
          .limit(limit),

        Transaction.countDocuments(filter),

        Transaction.aggregate([
          { $match: filter },
          {
            $group: {
              _id: "$type",
              total: { $sum: "$amountInPaise" },
              count: { $sum: 1 },
            },
          },
        ]),
      ]);

    const income =
      summary.find(
        (item) => item._id === "income"
      )?.total || 0;

    const expense =
      summary.find(
        (item) => item._id === "expense"
      )?.total || 0;

    res.status(200).json({
      success: true,
      transactions,

      summary: {
        totalIncome: income / 100,
        totalExpense: expense / 100,
        balance: (income - expense) / 100,
        totalTransactions: total,
      },

      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    });
  }
);

// Get single transaction
export const getTransaction = asyncHandler(
  async (req, res) => {
    validateId(req.params.id);

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      throw new AppError(
        "Transaction not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      transaction,
    });
  }
);

// Update transaction
export const updateTransaction = asyncHandler(
  async (req, res) => {
    validateId(req.params.id);

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!transaction) {
      throw new AppError(
        "Transaction not found",
        404
      );
    }

    const { amount, ...data } = req.body;

    const nextType =
      data.type ?? transaction.type;

    const nextCategory =
      data.category ?? transaction.category;

    const categories = (await categoriesFor(req.user._id))[nextType];

    if (!categories.includes(nextCategory)) {
      throw new AppError(
        "Invalid category for transaction type",
        400
      );
    }

    Object.assign(transaction, data);

    if (amount !== undefined) {
      transaction.amountInPaise =
        Math.round(amount * 100);
    }

    await transaction.save();

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction,
    });
  }
);

// Delete transaction
export const deleteTransaction = asyncHandler(
  async (req, res) => {
    validateId(req.params.id);

    const transaction =
      await Transaction.findOneAndDelete({
        _id: req.params.id,
        user: req.user._id,
      });

    if (!transaction) {
      throw new AppError(
        "Transaction not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  }
);

// Get transaction options
export const getTransactionOptions = asyncHandler(
  async (req, res) => {
    res.status(200).json({
      success: true,

      categories: await categoriesFor(req.user._id),

      paymentMethods: PAYMENT_METHODS,
    });
  }
);

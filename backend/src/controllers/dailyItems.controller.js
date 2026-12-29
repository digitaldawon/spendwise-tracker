import mongoose from "mongoose";
import DailyStore from "../models/DailyStore.js";
import DailyStoreEntry from "../models/DailyStoreEntry.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { localDate, validDate } from "../finance/dates.js";

const MAX_AMOUNT_IN_PAISE = 100000000000;

// Validate MongoDB ID
function validateId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid ID", 400);
  }
}

// Validate selected date
function validateDate(date) {
  if (
    typeof date !== "string" ||
    !validDate(date) ||
    date > localDate()
  ) {
    throw new AppError("Invalid date", 400);
  }
}

// Verify store belongs to logged-in user
async function findStore(userId, storeId) {
  validateId(storeId);

  const store = await DailyStore.findOne({
    _id: storeId,
    user: userId,
  });

  if (!store) {
    throw new AppError("Store not found", 404);
  }

  return store;
}

// Convert multiline text into item records
function parseItems(text) {
  if (typeof text !== "string" || text.length > 20000) {
    throw new AppError("Invalid item list", 400);
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length || lines.length > 100) {
    throw new AppError(
      "Enter between 1 and 100 items",
      400
    );
  }

  return lines.map((line, index) => {
    const match = line.match(
      /^(.+?)(?:\s*[-:]\s*|\s+)\s*₹?\s*(\d+(?:\.\d{1,2})?)$/
    );

    if (!match) {
      throw new AppError(
        `Invalid item or price on line ${index + 1}`,
        400
      );
    }

    const name = match[1].trim();

    const priceInPaise = Math.round(
      Number(match[2]) * 100
    );

    if (
      !name ||
      name.length > 100 ||
      !Number.isSafeInteger(priceInPaise) ||
      priceInPaise > MAX_AMOUNT_IN_PAISE
    ) {
      throw new AppError(
        `Invalid item on line ${index + 1}`,
        400
      );
    }

    return { name, priceInPaise };
  });
}

// Calculate store totals
async function calculateTotals(userId, storeId) {
  const result = await DailyStoreEntry.aggregate([
    {
      $match: {
        user: userId,
        store: storeId,
      },
    },
    {
      $group: {
        _id: "$kind",
        total: { $sum: "$amountInPaise" },
        itemCount: {
          $sum: { $size: "$items" },
        },
      },
    },
  ]);

  const purchases = result.find(
    (row) => row._id === "purchase"
  );

  const payments = result.find(
    (row) => row._id === "payment"
  );

  const totalPurchase = purchases?.total || 0;
  const totalPaid = payments?.total || 0;

  return {
    totalPurchase: totalPurchase / 100,
    totalPaid: totalPaid / 100,
    outstanding:
      Math.max(0, totalPurchase - totalPaid) / 100,
    credit:
      Math.max(0, totalPaid - totalPurchase) / 100,
    totalItems: purchases?.itemCount || 0,
  };
}

// Format entry for frontend
function formatEntry(entry) {
  if (!entry) return null;

  return {
    id: entry._id.toString(),
    kind: entry.kind,
    date: entry.date,
    amount: entry.amountInPaise / 100,
    itemCount: entry.items.length,
    items: entry.items.map((item) => ({
      name: item.name,
      price: item.priceInPaise / 100,
    })),
    notes: entry.notes,
  };
}

// Create store
export const createStore = asyncHandler(
  async (req, res) => {
    const name =
      typeof req.body.name === "string"
        ? req.body.name.trim().replace(/\s+/g, " ")
        : "";

    if (!name || name.length > 100) {
      throw new AppError(
        "Enter a valid store name",
        400
      );
    }

    const nameKey = name.toLowerCase();

    const existing = await DailyStore.findOne({
      user: req.user._id,
      nameKey,
    });

    if (existing) {
      throw new AppError(
        "This store already exists",
        409
      );
    }

    let store;

    try {
      store = await DailyStore.create({
        user: req.user._id,
        name,
        nameKey,
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError(
          "This store already exists",
          409
        );
      }

      throw error;
    }

    res.status(201).json({
      success: true,
      message: "Store added successfully",
      store: {
        id: store._id.toString(),
        name: store.name,
        totalPurchase: 0,
        totalPaid: 0,
        outstanding: 0,
        credit: 0,
        totalItems: 0,
      },
    });
  }
);

// Get all user stores
export const getStores = asyncHandler(
  async (req, res) => {
    const stores = await DailyStore.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    const totals = await DailyStoreEntry.aggregate([
      {
        $match: { user: req.user._id },
      },
      {
        $group: {
          _id: "$store",
          purchase: {
            $sum: {
              $cond: [
                { $eq: ["$kind", "purchase"] },
                "$amountInPaise",
                0,
              ],
            },
          },
          paid: {
            $sum: {
              $cond: [
                { $eq: ["$kind", "payment"] },
                "$amountInPaise",
                0,
              ],
            },
          },
          itemCount: {
            $sum: {
              $cond: [
                { $eq: ["$kind", "purchase"] },
                { $size: "$items" },
                0,
              ],
            },
          },
        },
      },
    ]);

    const totalsByStore = new Map(
      totals.map((row) => [
        row._id.toString(),
        row,
      ])
    );

    const data = stores.map((store) => {
      const row = totalsByStore.get(
        store._id.toString()
      );

      const purchase = row?.purchase || 0;
      const paid = row?.paid || 0;

      return {
        id: store._id.toString(),
        name: store.name,
        totalPurchase: purchase / 100,
        totalPaid: paid / 100,
        outstanding:
          Math.max(0, purchase - paid) / 100,
        credit:
          Math.max(0, paid - purchase) / 100,
        totalItems: row?.itemCount || 0,
      };
    });

    res.json({
      success: true,
      stores: data,
    });
  }
);

// Get store details, selected day and history
export const getStoreDetails = asyncHandler(
  async (req, res) => {
    const store = await findStore(
      req.user._id,
      req.params.storeId
    );

    const date = req.query.date || localDate();

    validateDate(date);

    const page = Number(req.query.page || 1);
    const limit = 20;

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 10000
    ) {
      throw new AppError("Invalid page", 400);
    }

    const filter = {
      user: req.user._id,
      store: store._id,
    };

    const [totals, day, history, count] =
      await Promise.all([
        calculateTotals(req.user._id, store._id),

        DailyStoreEntry.findOne({
          ...filter,
          kind: "purchase",
          date,
        }),

        DailyStoreEntry.find(filter)
          .sort({ date: -1, createdAt: -1, _id: -1 })
          .skip((page - 1) * limit)
          .limit(limit),

        DailyStoreEntry.countDocuments(filter),
      ]);

    res.json({
      success: true,
      store: {
        id: store._id.toString(),
        name: store.name,
        ...totals,
      },
      day: formatEntry(day),
      history: history.map(formatEntry),
      pagination: {
        page,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  }
);

// Create or edit a day's item list
export const saveDailyItems = asyncHandler(
  async (req, res) => {
    const store = await findStore(
      req.user._id,
      req.params.storeId
    );

    const { date } = req.params;
    validateDate(date);

    const items = parseItems(req.body.text);

    const amountInPaise = items.reduce(
      (sum, item) => sum + item.priceInPaise,
      0
    );

    if (amountInPaise > MAX_AMOUNT_IN_PAISE) {
      throw new AppError(
        "Daily total is too large",
        400
      );
    }

    const entry = await DailyStoreEntry.findOneAndUpdate(
      {
        user: req.user._id,
        store: store._id,
        kind: "purchase",
        date,
      },
      {
        $set: {
          items,
          amountInPaise,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
      }
    );

    res.json({
      success: true,
      message: "Daily items saved successfully",
      entry: formatEntry(entry),
    });
  }
);

// Record a full or partial payment
export const recordPayment = asyncHandler(
  async (req, res) => {
    const store = await findStore(
      req.user._id,
      req.params.storeId
    );

    const { amount, date, notes = "" } = req.body;

    validateDate(date);

    const amountInPaise = Math.round(amount * 100);

    if (
      typeof amount !== "number" ||
      !Number.isSafeInteger(amountInPaise) ||
      Math.abs(amount * 100 - amountInPaise) > 0.0001 ||
      amountInPaise <= 0 ||
      amountInPaise > MAX_AMOUNT_IN_PAISE
    ) {
      throw new AppError(
        "Enter a valid payment amount",
        400
      );
    }

    if (
      typeof notes !== "string" ||
      notes.length > 500
    ) {
      throw new AppError("Invalid payment notes", 400);
    }

    const entry = await DailyStoreEntry.create({
      user: req.user._id,
      store: store._id,
      kind: "payment",
      date,
      items: [],
      amountInPaise,
      notes,
    });

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      entry: formatEntry(entry),
    });
  }
);

// Delete a saved entry
export const deleteEntry = asyncHandler(
  async (req, res) => {
    const store = await findStore(
      req.user._id,
      req.params.storeId
    );

    validateId(req.params.entryId);

    const entry =
      await DailyStoreEntry.findOneAndDelete({
        _id: req.params.entryId,
        user: req.user._id,
        store: store._id,
      });

    if (!entry) {
      throw new AppError("Entry not found", 404);
    }

    res.json({
      success: true,
      message: "Entry deleted successfully",
    });
  }
);
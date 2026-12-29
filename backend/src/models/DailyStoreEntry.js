import mongoose from "mongoose";
import { validDate } from "../finance/dates.js";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      max: 100000000000,
      validate: Number.isSafeInteger,
    },
  },
  {
    _id: false,
  }
);

const dailyStoreEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DailyStore",
      required: true,
      immutable: true,
    },

    kind: {
      type: String,
      enum: ["purchase", "payment"],
      required: true,
      immutable: true,
    },

    date: {
      type: String,
      required: true,
      validate: {
        validator: validDate,
        message: "Invalid date",
      },
    },

    items: {
      type: [itemSchema],
      default: [],
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 0,
      max: 100000000000,
      validate: Number.isSafeInteger,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// One editable purchase list per store per day
dailyStoreEntrySchema.index(
  {
    user: 1,
    store: 1,
    date: 1,
    kind: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      kind: "purchase",
    },
  }
);

// Fast store history queries
dailyStoreEntrySchema.index({
  user: 1,
  store: 1,
  date: -1,
});

const DailyStoreEntry = mongoose.model(
  "DailyStoreEntry",
  dailyStoreEntrySchema
);

export default DailyStoreEntry;
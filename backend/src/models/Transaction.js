
import mongoose from "mongoose";

import {
  TRANSACTION_TYPES,
  PAYMENT_METHODS,
} from "../constants/transaction.constants.js";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    type: {
      type: String,
      enum: TRANSACTION_TYPES,
      required: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 1,
      max: 100000000000,
      validate: {
        validator: Number.isSafeInteger,
        message: "Amount must be an integer",
      },
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "cash",
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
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
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        ret.amount = ret.amountInPaise / 100;

        delete ret._id;
        delete ret.__v;
        delete ret.amountInPaise;
        delete ret.user;

        return ret;
      },
    },
  }
);

transactionSchema.index({
  user: 1,
  date: -1,
  _id: -1,
});

transactionSchema.index({
  user: 1,
  type: 1,
  date: -1,
});

transactionSchema.index({
  user: 1,
  category: 1,
  date: -1,
});

const Transaction = mongoose.model(
  "Transaction",
  transactionSchema
);

export default Transaction;

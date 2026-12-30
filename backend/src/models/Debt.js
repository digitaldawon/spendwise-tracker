import mongoose from "mongoose";
import { validDate } from "../finance/dates.js";

export const MAX_DEBT_AMOUNT = 100000000000;
export const MAX_PAYMENTS = 1000;

const repaymentSchema = new mongoose.Schema(
  {
    amountInPaise: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_DEBT_AMOUNT,
      validate: Number.isSafeInteger,
    },

    date: {
      type: String,
      required: true,
      validate: validDate,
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

const debtSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    person: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    direction: {
      type: String,
      enum: ["borrowed", "lent"],
      required: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 1,
      max: MAX_DEBT_AMOUNT,
      validate: Number.isSafeInteger,
    },

    date: {
      type: String,
      required: true,
      validate: validDate,
    },

    dueDate: {
      type: String,
      default: null,
      validate: {
        validator(value) {
          return value === null ||
            (validDate(value) && value >= this.date);
        },
        message: "Invalid due date",
      },
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    payments: {
      type: [repaymentSchema],
      default: [],
      validate: {
        validator(payments) {
          if (payments.length > MAX_PAYMENTS) return false;

          const total = payments.reduce(
            (sum, payment) => sum + payment.amountInPaise,
            0
          );

          return (
            total <= this.amountInPaise &&
            payments.every(
              (payment) => payment.date >= this.date
            )
          );
        },
        message: "Invalid repayment history",
      },
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

debtSchema.index({
  user: 1,
  createdAt: -1,
});

export default mongoose.model("Debt", debtSchema);

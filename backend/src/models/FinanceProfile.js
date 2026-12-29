import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, immutable: true },
  openingBalanceInPaise: { type: Number, default: 0, min: -100000000000, max: 100000000000, validate: Number.isSafeInteger },
  openingDate: { type: String, default: null },
  incomeCategories: { type: [String], default: [] },
  expenseCategories: { type: [String], default: [] },
}, { timestamps: true });

export default mongoose.model("FinanceProfile", schema);

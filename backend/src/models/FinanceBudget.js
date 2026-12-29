import mongoose from "mongoose";

const categoryLimit = new mongoose.Schema({
  category: { type: String, required: true },
  limitInPaise: { type: Number, required: true, min: 1, max: 100000000000, validate: Number.isSafeInteger },
}, { _id: false });

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  month: { type: String, required: true, immutable: true },
  limitInPaise: { type: Number, default: 0, min: 0, max: 100000000000, validate: Number.isSafeInteger },
  categories: { type: [categoryLimit], default: [] },
}, { timestamps: true });
schema.index({ user: 1, month: 1 }, { unique: true });

export default mongoose.model("FinanceBudget", schema);

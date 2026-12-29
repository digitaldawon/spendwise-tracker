import mongoose from "mongoose";

const dailyStoreSchema = new mongoose.Schema(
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

    nameKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate store names for the same user
dailyStoreSchema.index(
  { user: 1, nameKey: 1 },
  { unique: true }
);

const DailyStore = mongoose.model(
  "DailyStore",
  dailyStoreSchema
);

export default DailyStore;
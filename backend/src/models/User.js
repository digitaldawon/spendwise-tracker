
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

 password: {
  type: String,
  required: function () {
    return !this.googleId;
  },
  select: false,
},

googleId: {
  type: String,
  unique: true,
  sparse: true,
},

googleId: {
  type: String,
  unique: true,
  sparse: true,
},

passwordResetTokenHash: {
  type: String,
  select: false,
  index: true,
  sparse: true,
},

passwordResetExpiresAt: {
  type: Date,
  select: false,
},

passwordResetRequestedAt: {
  type: Date,
  select: false,
},


    currency: {
      type: String,
      default: "INR",
    },

    timezone: {
      type: String,
      default: "Asia/Kolkata",
    },

    monthlyBudget: {
      type: Number,
      default: 0,
      min: 0,
    },

    emailNotifications: {
      dailySummary: {
        type: Boolean,
        default: false,
      },

      summaryTime: {
        type: String,
        default: "22:00",
      },

      budgetAlerts: {
        type: Boolean,
        default: false,
      },
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      select: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
   toJSON: {
  transform(doc, ret) {
    delete ret.password;
    delete ret.googleId;
    delete ret.tokenVersion;
    delete ret.__v;
    delete ret.passwordResetTokenHash;
delete ret.passwordResetExpiresAt;
delete ret.passwordResetRequestedAt;

    return ret;
  },
},


passwordResetTokenHash: {
  type: String,
  select: false,
  index: true,
  sparse: true,
},

passwordResetExpiresAt: {
  type: Date,
  select: false,
},

passwordResetRequestedAt: {
  type: Date,
  select: false,
},


  }
);



const User = mongoose.model("User", userSchema);

export default User;

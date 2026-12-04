import mongoose from "mongoose";

const WalletTransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },
    amount: {
      type: Number, // تومان
      required: true,
      min: 1,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    walletTopUp: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WalletTopUp",
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

  },
  { timestamps: true },
);

WalletTransactionSchema.index({ user: 1, createdAt: -1 });
WalletTransactionSchema.index(
  { walletTopUp: 1 },
  { unique: true, sparse: true },
);
WalletTransactionSchema.index(
  { order: 1 },
  { unique: true, sparse: true }
);

export default mongoose.models.WalletTransaction ||
  mongoose.model("WalletTransaction", WalletTransactionSchema);

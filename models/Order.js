import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
      },
    ],

    productsDiscount: {
      type: Number,
      default: 0,
    },

    discountPrice: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      required: true,
    },

    finalPrice: {
      type: Number,
      required: true,
    },

    orderCode: {
      type: String,
      unique: true,
      sparse: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    paymentAuthority: {
      type: String,
      index: true,
    },

    paymentRefID: String,

    paidAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      required: true,
      enum: ["در انتظار", "در حال پردازش", "تکمیل شده", "لغو شده"],
      default: "در انتظار",
    },

    checkoutKey: {
      type: String,
      default: null,
    },

    paymentProvider: {
      type: String,
      enum: ["zarinpal", "wallet"],
    },

    emailSentAt: {
      type: Date,
      default: null,
    },

    emailSendingAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

OrderSchema.index(
  { user: 1, checkoutKey: 1 },
  {
    unique: true,
    partialFilterExpression: { checkoutKey: { $type: "string" } },
  },
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);

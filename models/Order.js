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

    paymentProvider: {
      type: String,
      enum: ["zarinpal"],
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
  },
  { timestamps: true },
);

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);

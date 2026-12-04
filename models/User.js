import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "نام کاربر الزامی است"],
      trim: true,
    },

    phone: {
      type: String,
      required: [true, "شماره کاربر الزامی است"],
      trim: true,
      unique: true,
    },

    email: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },

    isActive: {
      type: Boolean,
      default: false,
    },

    password: {
      type: String,
      select: false,
    },

    authVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    walletLedgerVersion: {
      type: Number,
      default: 0,
      min: 0,
    },

    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],

    addresses: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },

        recipientName: {
          type: String,
          required: true,
          trim: true,
        },

        recipientPhone: {
          type: String,
          required: true,
          trim: true,
        },

        province: {
          type: String,
          required: true,
          trim: true,
        },

        city: {
          type: String,
          required: true,
          trim: true,
        },

        fullAddress: {
          type: String,
          required: true,
          trim: true,
        },

        postalCode: {
          type: String,
          required: true,
          trim: true,
        },

        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.User || mongoose.model("User", UserSchema);

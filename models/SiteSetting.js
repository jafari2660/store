import mongoose from "mongoose";

const SiteSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
    },
    siteName: {
      type: String,
      required: true,
      trim: true,
      default: "کتاب یار",
    },
    logo: {
      type: String,
      default: "/images/site/ketabyar-logo.svg",
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteSetting ||
  mongoose.model("SiteSetting", SiteSettingSchema);
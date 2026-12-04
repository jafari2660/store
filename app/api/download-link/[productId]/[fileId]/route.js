import { createHash, randomBytes } from "crypto";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectToDatabase from "@/app/lib/db";
import { requireUser } from "@/app/lib/auth";
import DownloadToken from "@/models/DownloadToken";
import Order from "@/models/Order";
import ProductFile from "@/models/ProductFile";

export async function POST(request, { params }) {
  const auth = await requireUser(request);

  if (!auth.authorized) {
    return auth.response;
  }

  const { productId, fileId } = await params;

  if (
    !mongoose.Types.ObjectId.isValid(productId) ||
    !mongoose.Types.ObjectId.isValid(fileId)
  ) {
    return NextResponse.json(
      { message: "شناسه محصول یا فایل نامعتبر است." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const file = await ProductFile.findOne({
      _id: fileId,
      product: productId,
    }).select("_id");

    if (!file) {
      return NextResponse.json(
        { message: "فایل پیدا نشد." },
        { status: 404 }
      );
    }

    const order = await Order.findOne({
      user: auth.token.id,
      paymentStatus: "paid",
      "items.product": productId,
    }).select("_id");

    if (!order) {
      return NextResponse.json(
        { message: "برای دانلود این فایل باید سفارش پرداخت‌شده داشته باشید." },
        { status: 403 }
      );
    }

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await DownloadToken.create({
      tokenHash,
      user: auth.token.id,
      order: order._id,
      product: productId,
      file: fileId,
      expiresAt,
    });

    return NextResponse.json({
      url: `/api/download/${rawToken}`,
      expiresAt,
    });
  } catch (error) {
    console.error("CREATE DOWNLOAD LINK ERROR:", error);

    return NextResponse.json(
      { message: "ساخت لینک دانلود ناموفق بود." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";

import connectToDatabase from "@/app/lib/db";
import { requireUser } from "@/app/lib/auth";
import Order from "@/models/Order";
import ProductFile from "@/models/ProductFile";

export async function GET(request, { params }) {
  const auth = await requireUser(request);

  if (!auth.authorized) {
    return auth.response;
  }

  const { orderCode } = await params;

  if (
    typeof orderCode !== "string" ||
    orderCode.length < 5 ||
    orderCode.length > 50
  ) {
    return NextResponse.json(
      { message: "کد سفارش معتبر نیست." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const order = await Order.findOne({
      orderCode,
      user: auth.token.id,
      paymentStatus: "paid",
    })
      .populate("items.product", "name")
      .lean();

    if (!order) {
      return NextResponse.json(
        { message: "سفارش پرداخت‌شده‌ای با این کد پیدا نشد." },
        { status: 404 }
      );
    }

    const products = (order.items || [])
      .filter((item) => item.product?._id)
      .map((item) => ({
        productId: String(item.product._id),
        productName: item.product.name || "محصول",
      }));

    const productIds = products.map((product) => product.productId);

    const files = productIds.length
      ? await ProductFile.find({ product: { $in: productIds } })
          .select("_id product title extension")
          .sort({ order: 1 })
          .lean()
      : [];

    const productNames = new Map(
      products.map((product) => [product.productId, product.productName])
    );

    return NextResponse.json({
      orderCode: order.orderCode,
      orderSavings:
        Number(order.productsDiscount || 0) +
        Number(order.discountPrice || 0),
      files: files.map((file) => ({
        fileId: String(file._id),
        productId: String(file.product),
        productName:
          productNames.get(String(file.product)) || "محصول",
        title: file.title,
        extension: file.extension,
      })),
    });
  } catch (error) {
    console.error("GET ORDER DOWNLOADS ERROR:", error);

    return NextResponse.json(
      { message: "دریافت فایل‌های سفارش ناموفق بود." },
      { status: 500 }
    );
  }
}
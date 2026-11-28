import connectToDatabase from "@/app/lib/db";
import { requireAdmin } from "@/app/lib/auth";
import Order from "@/models/Order";
import { NextResponse } from "next/server";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

    const sales = await Order.find({ paymentStatus: "paid" })
      .select("finalPrice paidAt createdAt")
      .sort({ paidAt: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(sales);
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "دریافت آمار فروش ناموفق بود" },
      { status: 500 }
    );
  }
}
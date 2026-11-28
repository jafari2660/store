import connectToDatabase from "@/app/lib/db";
import { requireAdmin } from "@/app/lib/auth";
import Order from "@/models/Order";
import { NextResponse } from "next/server";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

    const payments = await Order.find()
      .populate("user", "name phone")
      .sort({ createdAt: -1 });

    return NextResponse.json(payments);
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
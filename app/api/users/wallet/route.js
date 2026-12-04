import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import WalletTransaction from "@/models/WalletTransaction";
import { requireUser } from "@/app/lib/auth";

export async function GET(request) {
  try {
    const auth = await requireUser(request);

    if (!auth.authorized) {
      return auth.response;
    }

    await connectToDatabase();

    const userId = new mongoose.Types.ObjectId(auth.token.id);

    const [balanceResult, transactions] = await Promise.all([
      WalletTransaction.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            balance: {
              $sum: {
                $cond: [
                  { $eq: ["$type", "credit"] },
                  "$amount",
                  { $multiply: ["$amount", -1] },
                ],
              },
            },
          },
        },
      ]),
      WalletTransaction.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    return NextResponse.json({
      balance: balanceResult[0]?.balance || 0,
      transactions,
    });
  } catch (error) {
    console.error("GET WALLET ERROR:", error);

    return NextResponse.json(
      { message: "دریافت کیف پول ناموفق بود." },
      { status: 500 }
    );
  }
}
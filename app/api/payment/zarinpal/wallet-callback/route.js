import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import WalletTopUp from "@/models/WalletTopUp";
import WalletTransaction from "@/models/WalletTransaction";

export const dynamic = "force-dynamic";

const VERIFY_URL =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
    : "https://api.zarinpal.com/pg/v4/payment/verify.json";

function redirectToWallet(request, result) {
  const baseUrl =
    process.env.NEXTAUTH_URL || new URL(request.url).origin;

  const url = new URL("/my-wallet", baseUrl);
  url.searchParams.set("topup", result);
  return NextResponse.redirect(url);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  try {
    await connectToDatabase();

    const topUp = authority
      ? await WalletTopUp.findOne({ authority })
      : null;

    if (!topUp) {
      return redirectToWallet(request, "failed");
    }

    // اگر callback موفق قبلاً پردازش شده، اعتبار دوباره ثبت نمی‌شود.
    if (topUp.paymentStatus === "paid") {
      return redirectToWallet(request, "success");
    }

    if (status !== "OK") {
      await WalletTopUp.updateOne(
        { _id: topUp._id, paymentStatus: "pending" },
        { $set: { paymentStatus: "failed" } }
      );

      return redirectToWallet(request, "failed");
    }

    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    if (!merchantId) {
      return redirectToWallet(request, "failed");
    }

    const verifyResponse = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: topUp.amount * 10, // تبدیل تومان به ریال
        authority,
      }),
    });

    const result = await verifyResponse.json();
    const code = result?.data?.code;

    if (!verifyResponse.ok || ![100, 101].includes(code)) {
      await WalletTopUp.updateOne(
        { _id: topUp._id, paymentStatus: "pending" },
        { $set: { paymentStatus: "failed" } }
      );

      return redirectToWallet(request, "failed");
    }

    // شاخص یکتا اجازه نمی‌دهد یک شارژ دوبار به کیف پول اضافه شود.
    try {
      await WalletTransaction.create({
        user: topUp.user,
        type: "credit",
        amount: topUp.amount,
        description: "شارژ کیف پول با زرین‌پال",
        walletTopUp: topUp._id,
      });
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }

    await WalletTopUp.updateOne(
      { _id: topUp._id },
      {
        $set: {
          paymentStatus: "paid",
          paidAt: new Date(),
          paymentRefID:
            result?.data?.ref_id != null
              ? String(result.data.ref_id)
              : undefined,
        },
      }
    );

    return redirectToWallet(request, "success");
  } catch (error) {
    console.error("WALLET TOP-UP CALLBACK ERROR:", error);
    return redirectToWallet(request, "failed");
  }
}
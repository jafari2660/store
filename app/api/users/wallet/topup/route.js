import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import WalletTopUp from "@/models/WalletTopUp";

const REQUEST_URL =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/request.json"
    : "https://api.zarinpal.com/pg/v4/payment/request.json";

const START_PAY_URL =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/StartPay/"
    : "https://www.zarinpal.com/pg/StartPay/";

export async function POST(request) {
  let topUpId = null;

  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "برای شارژ کیف پول ابتدا وارد حساب شوید." },
        { status: 401 }
      );
    }

    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    if (!merchantId) {
      return NextResponse.json(
        { message: "تنظیمات درگاه زرین‌پال کامل نیست." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const amount = Number(body.amount);

    // مبلغ به تومان است؛ حداقل ۱۰ هزار و حداکثر ۵۰ میلیون تومان.
    if (!Number.isSafeInteger(amount) || amount < 10000 || amount > 50000000) {
      return NextResponse.json(
        { message: "مبلغ باید بین ۱۰ هزار تا ۵۰ میلیون تومان باشد." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const topUp = await WalletTopUp.create({
      user: session.user.id,
      amount,
      paymentStatus: "pending",
    });

    topUpId = topUp._id;

    const baseUrl =
      process.env.NEXTAUTH_URL || new URL(request.url).origin;

    const callbackUrl = new URL(
      "/api/payment/zarinpal/wallet-callback",
      baseUrl
    );

    const amountInRials = amount * 10;

    const gatewayResponse = await fetch(REQUEST_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: amountInRials,
        callback_url: callbackUrl.toString(),
        description: "شارژ کیف پول",
        metadata: {
          email: session.user.email || undefined,
          mobile: session.user.phone || undefined,
        },
      }),
    });

    const result = await gatewayResponse.json();
    const authority = result?.data?.authority;

    if (!gatewayResponse.ok || result?.data?.code !== 100 || !authority) {
      await WalletTopUp.updateOne(
        { _id: topUp._id },
        { $set: { paymentStatus: "failed" } }
      );

      return NextResponse.json(
        { message: "دریافت لینک پرداخت از زرین‌پال ناموفق بود." },
        { status: 502 }
      );
    }

    topUp.authority = authority;
    await topUp.save();

    return NextResponse.json({
      paymentUrl: `${START_PAY_URL}${encodeURIComponent(authority)}`,
    });
  } catch (error) {
    console.error("WALLET TOP-UP REQUEST ERROR:", error);

    if (topUpId) {
      await WalletTopUp.updateOne(
        { _id: topUpId, paymentStatus: "pending" },
        { $set: { paymentStatus: "failed" } }
      ).catch(() => {});
    }

    return NextResponse.json(
      { message: "شروع پرداخت شارژ کیف پول ناموفق بود." },
      { status: 500 }
    );
  }
}
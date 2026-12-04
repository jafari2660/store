import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import { sendOrderPaidEmail } from "@/app/lib/orderEmail";

const ZARINPAL_API =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/request.json"
    : "https://api.zarinpal.com/pg/v4/payment/request.json";

function getOrderCode() {
  return `ST${Date.now().toString(36).toUpperCase()}${randomUUID()
    .slice(0, 6)
    .toUpperCase()}`;
}

export async function POST(req) {
  let createdOrderId = null;

  try {
    await connectToDatabase();

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "برای پرداخت باید وارد شوید" },
        { status: 401 }
      );
    }

    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    if (!merchantId) {
      return NextResponse.json(
        { error: "تنظیمات درگاه زرین‌پال کامل نیست" },
        { status: 503 }
      );
    }

    const cart = await Cart.findOne({ user: session.user.id }).populate(
      "items.product"
    );

    if (!cart?.items?.length) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );
    }

    let totalPrice = 0;
    let productsDiscount = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return NextResponse.json(
          { error: "یکی از محصولات سبد خرید دیگر موجود نیست" },
          { status: 400 }
        );
      }

      const originalPrice = Number(product.price) || 0;
      const finalProductPrice =
        product.discountPrice != null &&
        Number(product.discountPrice) < originalPrice
          ? Number(product.discountPrice)
          : originalPrice;

      totalPrice += originalPrice;
      productsDiscount += originalPrice - finalProductPrice;
    }

    const productsFinalPrice = totalPrice - productsDiscount;
    const discountPrice = Math.min(
      productsFinalPrice,
      Math.max(0, Number(cart.discountPrice) || 0)
    );
    const finalPrice = Math.max(0, productsFinalPrice - discountPrice);
    const orderCode = getOrderCode();

    const order = await Order.create({
      user: session.user.id,
      items: cart.items.map((item) => ({
        product: item.product._id,
      })),
      totalPrice,
      productsDiscount,
      discountPrice,
      finalPrice,
      orderCode,
      paymentProvider: "zarinpal",
      paymentStatus: finalPrice === 0 ? "paid" : "pending",
      status: finalPrice === 0 ? "در حال پردازش" : "در انتظار",
      ...(finalPrice === 0 ? { paidAt: new Date() } : {}),
    });

    createdOrderId = order._id;

    // قیمت فروشگاه تومان است؛ زرین‌پال مبلغ را به ریال می‌گیرد.
    const amountInRials = Math.round(finalPrice * 10);

    if (finalPrice === 0) {
      await Cart.deleteOne({ user: session.user.id });

      try {
        await sendOrderPaidEmail(order._id);
      } catch (emailError) {
        console.error("ORDER EMAIL ERROR:", emailError);
      }

      return NextResponse.json({
        orderCode,
        orderSavings: productsDiscount + discountPrice,
      });
    }

    if (!Number.isSafeInteger(amountInRials) || amountInRials < 1000) {
      await Order.updateOne(
        { _id: order._id },
        {
          paymentStatus: "failed",
          status: "لغو شده",
        }
      );

      return NextResponse.json(
        { error: "مبلغ سفارش برای پرداخت با زرین‌پال معتبر نیست" },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXTAUTH_URL || new URL(req.url).origin;
    const callbackUrl = new URL(
      "/api/payment/zarinpal/callback",
      baseUrl
    );

    const requestPayload = {
      merchant_id: merchantId,
      amount: amountInRials,
      callback_url: callbackUrl.toString(),
      description: `پرداخت سفارش ${orderCode}`,
      metadata: {
        email: session.user.email || undefined,
        mobile: session.user.phone || undefined,
      },
    };

    const gatewayResponse = await fetch(ZARINPAL_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestPayload),
      cache: "no-store",
    });

    const result = await gatewayResponse.json();
    const authority = result?.data?.authority;

    if (!gatewayResponse.ok || result?.data?.code !== 100 || !authority) {
      await Order.updateOne(
        { _id: order._id },
        {
          paymentStatus: "failed",
          status: "لغو شده",
        }
      );

      console.error(
        "ZARINPAL REQUEST ERROR:",
        result?.errors || result?.data
      );

      return NextResponse.json(
        { error: "دریافت لینک پرداخت از زرین‌پال ناموفق بود" },
        { status: 502 }
      );
    }

    order.paymentAuthority = authority;
    await order.save();

    const gatewayHost =
      process.env.ZARINPAL_SANDBOX === "true"
        ? "https://sandbox.zarinpal.com/pg/StartPay/"
        : "https://www.zarinpal.com/pg/StartPay/";

    return NextResponse.json({
      paymentUrl: `${gatewayHost}${encodeURIComponent(authority)}`,
    });
  } catch (error) {
    console.error("ZARINPAL REQUEST ERROR:", error);

    if (createdOrderId) {
      try {
        await Order.updateOne(
          { _id: createdOrderId, paymentStatus: "pending" },
          {
            paymentStatus: "failed",
            status: "لغو شده",
          }
        );
      } catch (updateError) {
        console.error("ZARINPAL ORDER UPDATE ERROR:", updateError);
      }
    }

    return NextResponse.json(
      { error: "شروع پرداخت با خطا مواجه شد. دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
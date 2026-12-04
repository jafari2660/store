import connectToDatabase from "@/app/lib/db";
import { NextResponse } from "next/server";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import { sendOrderPaidEmail } from "@/app/lib/orderEmail";

export const dynamic = "force-dynamic";

const VERIFY_URL =
  process.env.ZARINPAL_SANDBOX === "true"
    ? "https://sandbox.zarinpal.com/pg/v4/payment/verify.json"
    : "https://api.zarinpal.com/pg/v4/payment/verify.json";

function redirectToCheckout(req, params) {
  const baseUrl = process.env.NEXTAUTH_URL || new URL(req.url).origin;
  const destination = new URL("/checkout", baseUrl);

  for (const [key, value] of Object.entries(params)) {
    if (value != null) {
      destination.searchParams.set(key, String(value));
    }
  }

  return NextResponse.redirect(destination);
}

async function trySendOrderEmail(orderId) {
  try {
    await sendOrderPaidEmail(orderId);
  } catch (error) {
    console.error("ORDER EMAIL ERROR:", error);
  }
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  try {
    await connectToDatabase();

    const order = authority
      ? await Order.findOne({
          paymentAuthority: authority,
          paymentProvider: "zarinpal",
        })
      : null;

    if (!order) {
      return redirectToCheckout(req, { payment: "failed" });
    }

    // اگر callback موفق قبلاً پردازش شده، ایمیل ارسال‌نشده را هم تلاش می‌کنیم.
    if (order.paymentStatus === "paid") {
      await trySendOrderEmail(order._id);

      return redirectToCheckout(req, {
        payment: "success",
        orderCode: order.orderCode,
        savings: order.productsDiscount + order.discountPrice,
      });
    }

    if (status !== "OK") {
      order.paymentStatus = "failed";
      order.status = "لغو شده";
      await order.save();

      return redirectToCheckout(req, { payment: "failed" });
    }

    const merchantId = process.env.ZARINPAL_MERCHANT_ID;

    if (!merchantId) {
      return redirectToCheckout(req, { payment: "failed" });
    }

    const amountInRials = Math.round(Number(order.finalPrice) * 10);

    const gatewayResponse = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: amountInRials,
        authority,
      }),
      cache: "no-store",
    });

    const result = await gatewayResponse.json();
    const code = result?.data?.code;

    if (!gatewayResponse.ok || ![100, 101].includes(code)) {
      order.paymentStatus = "failed";
      order.status = "لغو شده";
      await order.save();

      console.error(
        "ZARINPAL VERIFY ERROR:",
        result?.errors || result?.data
      );

      return redirectToCheckout(req, { payment: "failed" });
    }

    order.paymentStatus = "paid";
    order.paidAt = new Date();
    order.status = "در حال پردازش";
    order.paymentRefID =
      result.data.ref_id != null ? String(result.data.ref_id) : undefined;

    await order.save();

    await trySendOrderEmail(order._id);

    const cart = await Cart.findOne({ user: order.user });

    if (cart) {
      const orderedItems = order.items
        .map((item) => item.product.toString())
        .sort();

      const currentItems = cart.items
        .map((item) => item.product.toString())
        .sort();

      const sameItems =
        orderedItems.length === currentItems.length &&
        orderedItems.every((id, index) => id === currentItems[index]);

      if (sameItems) {
        await Cart.deleteOne({ _id: cart._id });
      }
    }

    return redirectToCheckout(req, {
      payment: "success",
      orderCode: order.orderCode,
      savings: order.productsDiscount + order.discountPrice,
    });
  } catch (error) {
    console.error("ZARINPAL CALLBACK ERROR:", error);
    return redirectToCheckout(req, { payment: "failed" });
  }
}
import mongoose from "mongoose";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import connectToDatabase from "@/app/lib/db";
import { requireUser } from "@/app/lib/auth";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import User from "@/models/User";
import WalletTransaction from "@/models/WalletTransaction";
import { sendOrderPaidEmail } from "@/app/lib/orderEmail";

function makeOrderCode() {
  return `ST${Date.now().toString(36).toUpperCase()}${randomUUID()
    .replaceAll("-", "")
    .slice(0, 8)
    .toUpperCase()}`;
}

export async function POST(request) {
  const auth = await requireUser(request);

  if (!auth.authorized) {
    return auth.response;
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "درخواست معتبر نیست." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { message: "اطلاعات ارسالی معتبر نیست." },
      { status: 400 }
    );
  }

  const checkoutKey = body.checkoutKey;

  if (
    typeof checkoutKey !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(checkoutKey)
  ) {
    return NextResponse.json(
      { message: "شناسه پرداخت معتبر نیست. صفحه را تازه‌سازی کنید." },
      { status: 400 }
    );
  }

  await connectToDatabase();

  const dbSession = await mongoose.startSession();
  let createdOrder = null;
  let errorCode = null;

  try {
    await dbSession.withTransaction(async () => {
      // اگر درخواست قبلی با همین کلید ثبت شده، سفارش قبلی را برگردان.
      const existingOrder = await Order.findOne({
        user: auth.token.id,
        checkoutKey,
      }).session(dbSession);

      if (existingOrder) {
        createdOrder = existingOrder;
        return;
      }

      // نوشتن روی کاربر، درخواست‌های هم‌زمان این کاربر را سریال می‌کند.
      await User.updateOne(
        { _id: auth.token.id },
        { $inc: { walletLedgerVersion: 1 } },
        { session: dbSession }
      );

      const cart = await Cart.findOne({ user: auth.token.id })
        .populate("items.product")
        .session(dbSession);

      if (!cart?.items?.length) {
        errorCode = "EMPTY_CART";
        throw new Error(errorCode);
      }

      let totalPrice = 0;
      let productsDiscount = 0;

      for (const item of cart.items) {
        const product = item.product;

        if (
          !product ||
          !product.isActive ||
          !product.saleStatus ||
          !Number.isSafeInteger(Number(product.price)) ||
          Number(product.price) < 0
        ) {
          errorCode = "INVALID_PRODUCT";
          throw new Error(errorCode);
        }

        const originalPrice = Number(product.price);
        const discountedPrice =
          product.discountPrice != null &&
          Number(product.discountPrice) >= 0 &&
          Number(product.discountPrice) < originalPrice
            ? Number(product.discountPrice)
            : originalPrice;

        totalPrice += originalPrice;
        productsDiscount += originalPrice - discountedPrice;
      }

      const productsFinalPrice = totalPrice - productsDiscount;
      const discountPrice = Math.min(
        productsFinalPrice,
        Math.max(0, Number(cart.discountPrice) || 0)
      );
      const finalPrice = Math.max(0, productsFinalPrice - discountPrice);

      const balanceRows = await WalletTransaction.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(auth.token.id) } },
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
      ]).session(dbSession);

      const balance = balanceRows[0]?.balance ?? 0;

      if (balance < finalPrice) {
        errorCode = "INSUFFICIENT_BALANCE";
        throw new Error(errorCode);
      }

      const [order] = await Order.create(
        [
          {
            user: auth.token.id,
            items: cart.items.map((item) => ({
              product: item.product._id,
            })),
            totalPrice,
            productsDiscount,
            discountPrice,
            finalPrice,
            orderCode: makeOrderCode(),
            checkoutKey,
            paymentProvider: "wallet",
            paymentStatus: "paid",
            paidAt: new Date(),
            status: "در حال پردازش",
          },
        ],
        { session: dbSession }
      );

      if (finalPrice > 0) {
        await WalletTransaction.create(
          [
            {
              user: auth.token.id,
              order: order._id,
              type: "debit",
              amount: finalPrice,
              description: `پرداخت سفارش ${order.orderCode}`,
            },
          ],
          { session: dbSession }
        );
      }

      await Cart.deleteOne(
        { _id: cart._id, user: auth.token.id },
        { session: dbSession }
      );

      createdOrder = order;
    });

    if (!createdOrder) {
      return NextResponse.json(
        { message: "ثبت سفارش ناموفق بود." },
        { status: 500 }
      );
    }

    sendOrderPaidEmail(createdOrder._id).catch((error) => {
      console.error("ORDER EMAIL ERROR:", error);
    });

    return NextResponse.json({
      orderCode: createdOrder.orderCode,
      orderSavings:
        createdOrder.productsDiscount + createdOrder.discountPrice,
    });
  } catch (error) {
    if (errorCode === "EMPTY_CART") {
      return NextResponse.json(
        { message: "سبد خرید شما خالی است." },
        { status: 400 }
      );
    }

    if (errorCode === "INVALID_PRODUCT") {
      return NextResponse.json(
        { message: "یکی از محصولات سفارش قابل فروش نیست." },
        { status: 400 }
      );
    }

    if (errorCode === "INSUFFICIENT_BALANCE") {
      return NextResponse.json(
        { message: "موجودی کیف پول برای این سفارش کافی نیست." },
        { status: 400 }
      );
    }

    console.error("WALLET CHECKOUT ERROR:", error);
    return NextResponse.json(
      { message: "پرداخت با کیف پول ناموفق بود." },
      { status: 500 }
    );
  } finally {
    await dbSession.endSession();
  }
}
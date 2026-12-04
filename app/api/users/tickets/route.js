
import { NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import Order from "@/models/Order";
import { requireUser } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
   const auth = await requireUser(request);

if (!auth.authorized) {
  return auth.response;
}

    await connectDB();

    const tickets = await Ticket.find({
      user: auth.token.id,
    })
      .select("-messages")
      .sort({ lastMessageAt: -1 })
      .lean();

    return NextResponse.json({ tickets });
  } catch (error) {
    console.error("GET USER TICKETS:", error);

    return NextResponse.json(
      { message: "خطا در دریافت تیکت‌ها" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
   const auth = await requireUser(request);

if (!auth.authorized) {
  return auth.response;
}

    await connectDB();

    const body = await request.json();

    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const category = body.category;
    const orderId = body.orderId || null;

    const allowedCategories = [
      "order",
      "payment",
      "product",
      "shipping",
      "other",
    ];

    if (!subject || subject.length > 150) {
      return NextResponse.json(
        { message: "عنوان تیکت معتبر نیست" },
        { status: 400 }
      );
    }

    if (!message || message.length > 5000) {
      return NextResponse.json(
        { message: "متن پیام معتبر نیست" },
        { status: 400 }
      );
    }

    if (!allowedCategories.includes(category)) {
      return NextResponse.json(
        { message: "دسته‌بندی معتبر نیست" },
        { status: 400 }
      );
    }

    let order = null;

    if (orderId) {
      if (!/^[0-9a-fA-F]{24}$/.test(orderId)) {
        return NextResponse.json(
          { message: "شناسه سفارش معتبر نیست" },
          { status: 400 }
        );
      }

      order = await Order.findOne({
        _id: orderId,
        user:auth.token.id,
      }).select("_id");

      if (!order) {
        return NextResponse.json(
          { message: "سفارش پیدا نشد" },
          { status: 404 }
        );
      }
    }

    const ticketCode =
      "T-" +
      Date.now().toString().slice(-9) +
      Math.floor(100 + Math.random() * 900);

    const ticket = await Ticket.create({
      user: auth.token.id,
      ticketCode,
      subject,
      category,
      order: order?._id || null,
      status: "waiting_admin",
      messages: [
        {
          sender: auth.token.id,
          senderRole: "USER",
          message,
        },
      ],
      lastMessageAt: new Date(),
    });

    return NextResponse.json(
      {
        message: "تیکت با موفقیت ثبت شد",
        ticket,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE TICKET:", error);

    return NextResponse.json(
      { message: "خطا در ثبت تیکت" },
      { status: 500 }
    );
  }
}

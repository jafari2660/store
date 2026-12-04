import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import { requireAdmin } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const auth = await requireAdmin(request);

    if (!auth.authorized) {
      return auth.response;
    }
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "شناسه نامعتبر است" },
        { status: 400 },
      );
    }

    await connectDB();

    const ticket = await Ticket.findById(id)
      .populate("user", "name phone email")
      .populate("order", "orderCode finalPrice status")
      .lean();

    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد" }, { status: 404 });
    }

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error("ADMIN GET TICKET:", error);

    return NextResponse.json(
      { message: "خطا در دریافت تیکت" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    const auth = await requireAdmin(request);

    if (!auth.authorized) {
      return auth.response;
    }

    const { id } = await params;
    const body = await request.json();

    const message = String(body.message || "").trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "شناسه نامعتبر است" },
        { status: 400 },
      );
    }

    if (!message || message.length > 5000) {
      return NextResponse.json(
        { message: "متن پاسخ معتبر نیست" },
        { status: 400 },
      );
    }

    await connectDB();

    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد" }, { status: 404 });
    }

    if (ticket.status === "closed") {
      return NextResponse.json(
        { message: "این تیکت بسته شده است" },
        { status: 400 },
      );
    }

    ticket.messages.push({
      sender: auth.token.id,
      senderRole: "ADMIN",
      message,
    });

    ticket.status = "answered";
    ticket.lastMessageAt = new Date();

    await ticket.save();

    return NextResponse.json({
      message: "پاسخ ارسال شد",
      ticket,
    });
  } catch (error) {
    console.error("ADMIN REPLY TICKET:", error);

    return NextResponse.json({ message: "خطا در ارسال پاسخ" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin(request);

    if (!auth.authorized) {
      return auth.response;
    }

    const { id } = await params;
    const body = await request.json();

    const allowedStatuses = ["open", "waiting_admin", "answered", "closed"];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "شناسه نامعتبر است" },
        { status: 400 },
      );
    }

    if (!allowedStatuses.includes(body.status)) {
      return NextResponse.json(
        { message: "وضعیت نامعتبر است" },
        { status: 400 },
      );
    }

    await connectDB();

    const ticket = await Ticket.findByIdAndUpdate(
      id,
      { status: body.status },
      { new: true, runValidators: true },
    );

    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد" }, { status: 404 });
    }

    return NextResponse.json({
      message: "وضعیت تیکت تغییر کرد",
      ticket,
    });
  } catch (error) {
    console.error("ADMIN UPDATE TICKET:", error);

    return NextResponse.json(
      { message: "خطا در تغییر وضعیت" },
      { status: 500 },
    );
  }
}

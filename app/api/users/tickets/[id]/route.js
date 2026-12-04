import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import { requireUser } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const auth = await requireUser(request);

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

    const ticket = await Ticket.findOne({
      _id: id,
      user: auth.token.id,
    }).lean();

    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد" }, { status: 404 });
    }

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error("GET TICKET:", error);

    return NextResponse.json(
      { message: "خطا در دریافت تیکت" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    const auth = await requireUser(request);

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

    const body = await request.json();
    const message = String(body.message || "").trim();

    if (!message || message.length > 5000) {
      return NextResponse.json(
        { message: "متن پیام معتبر نیست" },
        { status: 400 },
      );
    }

    await connectDB();

    const ticket = await Ticket.findOne({
      _id: id,
      user: auth.token.id,
    });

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
      senderRole: "USER",
      message,
    });

    ticket.status = "waiting_admin";
    ticket.lastMessageAt = new Date();

    await ticket.save();

    return NextResponse.json({
      message: "پیام ارسال شد",
      ticket,
    });
  } catch (error) {
    console.error("SEND USER TICKET MESSAGE:", error);

    return NextResponse.json({ message: "خطا در ارسال پیام" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const auth = await requireUser(request);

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

    const ticket = await Ticket.findOne({
      _id: id,
      user: auth.token.id,
    });

    if (!ticket) {
      return NextResponse.json({ message: "تیکت پیدا نشد" }, { status: 404 });
    }

    ticket.status = "closed";
    await ticket.save();

    return NextResponse.json({
      message: "تیکت بسته شد",
      ticket,
    });
  } catch (error) {
    console.error("CLOSE TICKET:", error);

    return NextResponse.json({ message: "خطا در بستن تیکت" }, { status: 500 });
  }
}

import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/app/lib/db";
import Comment from "@/models/Comment";
import Product from "@/models/Product";
import User from "@/models/User";

export async function GET(_request, { params }) {
  try {
    await connectToDatabase();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ message: "محصول پیدا نشد" }, { status: 404 });
    }

    const comments = await Comment.find({
      product: id,
      isApproved: true,
    })
      .populate({ path: "user", model: User, select: "name" })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(comments);
  } catch {
    return NextResponse.json(
      { message: "دریافت نظرات ناموفق بود" },
      { status: 500 },
    );
  }
}

export async function POST(request, { params }) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "برای ثبت نظر وارد حساب شوید" },
        { status: 401 },
      );
    }

    await connectToDatabase();

    const { id } = await params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !(await Product.exists({ _id: id }))
    ) {
      return NextResponse.json({ message: "محصول پیدا نشد" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim() : "";

    if (text.length < 3 || text.length > 2000) {
      return NextResponse.json(
        { message: "متن نظر باید بین ۳ تا ۲۰۰۰ نویسه باشد" },
        { status: 400 },
      );
    }

    const comment = await Comment.create({
      user: session.user.id,
      product: id,
      text,
      isApproved: false,
    });

    return NextResponse.json(
      { message: "نظر شما برای بررسی ثبت شد", commentId: comment._id },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { message: "ثبت نظر ناموفق بود" },
      { status: 500 },
    );
  }
}
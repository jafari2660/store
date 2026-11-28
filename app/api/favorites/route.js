import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";

import User from "@/models/User";
import Product from "@/models/Product";

// دریافت علاقه‌مندی‌ها
export async function GET(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({
      req,
      ...authOptions,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const user = await User.findById(
      session.user.id
    ).populate("favorites");

    return NextResponse.json({
      favorites: user?.favorites || [],
    });

  } catch (error) {
    console.error("GET FAVORITES ERROR:", error);

    return NextResponse.json(
      { error: "خطا در دریافت علاقه‌مندی‌ها" },
      { status: 500 }
    );
  }
}

// افزودن به علاقه‌مندی‌ها
export async function POST(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({
      req,
      ...authOptions,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "شناسه محصول ارسال نشده است" },
        { status: 400 }
      );
    }

    const product = await Product.findById(productId);

    if (!product) {
      return NextResponse.json(
        { error: "محصول پیدا نشد" },
        { status: 404 }
      );
    }

    await User.findByIdAndUpdate(
      session.user.id,
      {
        $addToSet: {
          favorites: productId,
        },
      }
    );

    return NextResponse.json({
      message: "به علاقه‌مندی‌ها اضافه شد",
    });

  } catch (error) {
    console.error("ADD FAVORITE ERROR:", error);

    return NextResponse.json(
      { error: "خطا در افزودن علاقه‌مندی" },
      { status: 500 }
    );
  }
}

// حذف از علاقه‌مندی‌ها
export async function DELETE(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({
      req,
      ...authOptions,
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "ابتدا وارد حساب کاربری شوید" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    await User.findByIdAndUpdate(
      session.user.id,
      {
        $pull: {
          favorites: productId,
        },
      }
    );

    return NextResponse.json({
      message: "از علاقه‌مندی‌ها حذف شد",
    });

  } catch (error) {
    console.error("DELETE FAVORITE ERROR:", error);

    return NextResponse.json(
      { error: "خطا در حذف علاقه‌مندی" },
      { status: 500 }
    );
  }
}
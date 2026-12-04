import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { requireUser } from "@/app/lib/auth";

export async function POST(request) {
  try {
    const auth = await requireUser(request);

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();
    const currentPassword = body.currentPassword;
    const newPassword = body.newPassword;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      return NextResponse.json(
        { message: "رمز فعلی و رمز جدید را وارد کنید." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        { message: "رمز جدید باید بین ۸ تا ۱۲۸ کاراکتر باشد." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(auth.token.id).select("+password");

    if (!user || !user.isActive || !user.password) {
      return NextResponse.json(
        { message: "حساب کاربری یا رمز فعلی معتبر نیست." },
        { status: 400 }
      );
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        { message: "رمز فعلی صحیح نیست." },
        { status: 400 }
      );
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.authVersion = (user.authVersion || 0) + 1;
    await user.save();

    return NextResponse.json({
      message: "رمز عبور با موفقیت تغییر کرد. دوباره وارد حساب شوید.",
    });
  } catch (error) {
    console.error("CHANGE PASSWORD ERROR:", error);

    return NextResponse.json(
      { message: "تغییر رمز عبور انجام نشد." },
      { status: 500 }
    );
  }
}
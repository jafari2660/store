import connectToDatabase from "@/app/lib/db";
import FAQ from "@/models/FAQ";
import { requireAdmin } from "@/app/lib/auth";
import { NextResponse } from "next/server";

export async function PUT(request, { params }) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

    const { id } = await params;
    const body = await request.json();

    const question =
      typeof body.question === "string" ? body.question.trim() : "";
    const answer =
      typeof body.answer === "string" ? body.answer.trim() : "";
    const order = Number(body.order ?? 0);

    if (!question || !answer) {
      return NextResponse.json(
        { message: "سؤال و پاسخ را وارد کنید" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(order) || order < 0) {
      return NextResponse.json(
        { message: "ترتیب باید عددی صفر یا بیشتر باشد" },
        { status: 400 }
      );
    }

    const faq = await FAQ.findByIdAndUpdate(
      id,
      {
        question,
        answer,
        order,
        isActive: body.isActive !== false,
      },
      { new: true, runValidators: true }
    );

    if (!faq) {
      return NextResponse.json(
        { message: "سؤال پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json(faq);
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

    const { id } = await params;
    const faq = await FAQ.findByIdAndDelete(id);

    if (!faq) {
      return NextResponse.json(
        { message: "سؤال پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "سؤال حذف شد" });
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
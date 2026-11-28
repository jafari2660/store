import connectToDatabase from "@/app/lib/db";
import FAQ from "@/models/FAQ";
import { requireAdmin } from "@/app/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request) {
  const showAll = new URL(request.url).searchParams.get("all") === "true";

  if (showAll) {
    const auth = await requireAdmin(request);
    if (!auth.authorized) return auth.response;
  }

  try {
    await connectToDatabase();

    const faqs = await FAQ.find(showAll ? {} : { isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(faqs);
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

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

    const faq = await FAQ.create({
      question,
      answer,
      order,
      isActive: body.isActive !== false,
    });

    return NextResponse.json(faq, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
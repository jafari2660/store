import connectToDatabase from "@/app/lib/db";
import MenuItem from "@/models/MenuItem";
import { requireAdmin } from "@/app/lib/auth";
import { NextResponse } from "next/server";

function normalizeHref(value) {
  const [pathname, ...queryParts] = value.trim().split("?");
  const cleanPath = pathname.replace(/^\/+|\/+$/g, "");
  const path = cleanPath ? `/${cleanPath}` : "/";

  return queryParts.length
    ? `${path}?${queryParts.join("?")}`
    : path;
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  try {
    await connectToDatabase();

    const { id } = await params;
    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const type = body.type;
    const rawHref = typeof body.href === "string" ? body.href.trim() : "";
    const order = Number(body.order ?? 0);

    if (!title) {
      return NextResponse.json(
        { message: "عنوان منو را وارد کنید" },
        { status: 400 }
      );
    }

    if (!["link", "categories"].includes(type)) {
      return NextResponse.json(
        { message: "نوع آیتم منو معتبر نیست" },
        { status: 400 }
      );
    }

    if (type === "link" && !rawHref) {
      return NextResponse.json(
        { message: "آدرس صفحه را وارد کنید" },
        { status: 400 }
      );
    }

    if (type === "link" && /^(?:[a-z]+:)?\/\//i.test(rawHref)) {
      return NextResponse.json(
        { message: "آدرس باید مسیر داخلی سایت باشد؛ مثل /books" },
        { status: 400 }
      );
    }

    const href = type === "categories" ? "" : normalizeHref(rawHref);

    if (!Number.isFinite(order) || order < 0) {
      return NextResponse.json(
        { message: "ترتیب منو باید یک عدد صفر یا بیشتر باشد" },
        { status: 400 }
      );
    }

    const item = await MenuItem.findByIdAndUpdate(
      id,
      {
        title,
        href,
        type,
        order,
        isActive: body.isActive === true,
      },
      { new: true, runValidators: true }
    );

    if (!item) {
      return NextResponse.json(
        { message: "آیتم منو پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "ویرایش آیتم منو ناموفق بود" },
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
    const item = await MenuItem.findByIdAndDelete(id);

    if (!item) {
      return NextResponse.json(
        { message: "آیتم منو پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "آیتم منو حذف شد" });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "حذف آیتم منو ناموفق بود" },
      { status: 500 }
    );
  }
}
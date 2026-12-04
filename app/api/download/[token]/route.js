import { createHash } from "crypto";
import { readFile } from "fs/promises";
import { join } from "path";
import { NextResponse } from "next/server";

import connectToDatabase from "@/app/lib/db";
import { requireUser } from "@/app/lib/auth";
import DownloadToken from "@/models/DownloadToken";
import Order from "@/models/Order";
import ProductFile from "@/models/ProductFile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const auth = await requireUser(request);

  if (!auth.authorized) {
    return auth.response;
  }

  const { token } = await params;

  if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
    return NextResponse.json(
      { message: "لینک دانلود معتبر نیست." },
      { status: 400 }
    );
  }

  try {
    await connectToDatabase();

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const now = new Date();

    // این شرط اجازه نمی‌دهد دو درخواست هم‌زمان یک توکن را مصرف کنند.
    const downloadToken = await DownloadToken.findOneAndUpdate(
      {
        tokenHash,
        user: auth.token.id,
        usedAt: null,
        expiresAt: { $gt: now },
      },
      { $set: { usedAt: now } },
      { new: true }
    );

    if (!downloadToken) {
      return NextResponse.json(
        { message: "لینک دانلود منقضی شده یا قبلاً استفاده شده است." },
        { status: 410 }
      );
    }

    const [order, file] = await Promise.all([
      Order.findOne({
        _id: downloadToken.order,
        user: auth.token.id,
        paymentStatus: "paid",
        "items.product": downloadToken.product,
      }).select("_id"),

      ProductFile.findOne({
        _id: downloadToken.file,
        product: downloadToken.product,
      }).select("storedName originalName extension"),
    ]);

    if (!order || !file) {
      return NextResponse.json(
        { message: "اجازه دانلود این فایل را ندارید." },
        { status: 403 }
      );
    }

    // storedName نام تولیدشده توسط سرور است؛ نام ارسالی کاربر در مسیر فایل استفاده نمی‌شود.
    if (
      typeof file.storedName !== "string" ||
      file.storedName.includes("/") ||
      file.storedName.includes("\\") ||
      file.storedName.includes("..")
    ) {
      return NextResponse.json(
        { message: "مسیر فایل معتبر نیست." },
        { status: 500 }
      );
    }

    const filePath = join(
      process.cwd(),
      "private_uploads",
      "products",
      String(downloadToken.product),
      file.storedName
    );

    const contents = await readFile(filePath);
    const safeName = encodeURIComponent(
      file.originalName || `download.${file.extension}`
    ).replaceAll("'", "%27");

    return new Response(contents, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition":
          `attachment; filename="download.${file.extension}"; ` +
          `filename*=UTF-8''${safeName}`,
        "Content-Length": String(contents.length),
        "Cache-Control": "no-store, private",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("DOWNLOAD FILE ERROR:", error);

    return NextResponse.json(
      { message: "دانلود فایل ناموفق بود." },
      { status: 404 }
    );
  }
}
import connectToDatabase from "@/app/lib/db";
import SiteSetting from "@/models/SiteSetting";
import { requireAdmin } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { join } from "path";
import { mkdir, writeFile, unlink } from "fs/promises";

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

const LOGO_TYPES = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
};

export async function GET() {
  try {
    await connectToDatabase();

    let settings = await SiteSetting.findOne({ key: "main" });

    if (!settings) {
      settings = await SiteSetting.create({ key: "main" });
    }

    return NextResponse.json({
      siteName: settings.siteName,
      logo: settings.logo,
    });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "دریافت تنظیمات سایت ناموفق بود" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) return auth.response;

  let savedLogoPath = null;

  try {
    await connectToDatabase();

    const formData = await request.formData();
    const siteName = String(formData.get("siteName") || "").trim();
    const logoFile = formData.get("logo");

    if (!siteName) {
      return NextResponse.json(
        { message: "نام سایت را وارد کنید" },
        { status: 400 }
      );
    }

    if (siteName.length > 60) {
      return NextResponse.json(
        { message: "نام سایت نباید بیشتر از ۶۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    let logoUrl = null;

    if (logoFile instanceof File && logoFile.size > 0) {
      const extension = LOGO_TYPES[logoFile.type];

      if (!extension) {
        return NextResponse.json(
          { message: "فرمت لوگو باید PNG، JPG، WebP یا SVG باشد" },
          { status: 400 }
        );
      }

      if (logoFile.size > MAX_LOGO_SIZE) {
        return NextResponse.json(
          { message: "حجم لوگو نباید بیشتر از ۵ مگابایت باشد" },
          { status: 400 }
        );
      }

      let fileBuffer;

      if (logoFile.type === "image/svg+xml") {
        const svgText = await logoFile.text();

        if (
          !/^\s*<svg\b/i.test(svgText) ||
          /<script\b|<foreignObject\b|\son[a-z]+\s*=|javascript:/i.test(
            svgText
          )
        ) {
          return NextResponse.json(
            { message: "محتوای فایل SVG معتبر نیست" },
            { status: 400 }
          );
        }

        fileBuffer = Buffer.from(svgText);
      } else {
        fileBuffer = Buffer.from(await logoFile.arrayBuffer());
      }

      const logoDirectory = join(
        process.cwd(),
        "public",
        "images",
        "site"
      );

      await mkdir(logoDirectory, { recursive: true });

      const fileName = `${randomUUID()}${extension}`;
      savedLogoPath = join(logoDirectory, fileName);
      await writeFile(savedLogoPath, fileBuffer);

      logoUrl = `/images/site/${fileName}`;
    }

    let settings = await SiteSetting.findOne({ key: "main" });

    if (!settings) {
      settings = new SiteSetting({ key: "main" });
    }

    settings.siteName = siteName;

    if (logoUrl) {
      settings.logo = logoUrl;
    }

    await settings.save();

    return NextResponse.json({
      message: "تنظیمات سایت ذخیره شد",
      siteName: settings.siteName,
      logo: settings.logo,
    });
  } catch (error) {
    if (savedLogoPath) {
      await unlink(savedLogoPath).catch(() => {});
    }

    return NextResponse.json(
      { message: error.message || "ذخیرهٔ تنظیمات سایت ناموفق بود" },
      { status: 500 }
    );
  }
}
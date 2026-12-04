
import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { requireUser } from "@/app/lib/auth";

function normalizePhone(phone) {
  let normalized = phone.trim();

  if (normalized.startsWith("+98")) {
    normalized = `0${normalized.slice(3)}`;
  } else if (normalized.startsWith("9")) {
    normalized = `0${normalized}`;
  }

  return normalized;
}

function validateAddress(data) {
  const requiredFields = [
    "title",
    "recipientName",
    "recipientPhone",
    "province",
    "city",
    "fullAddress",
    "postalCode",
  ];

  for (const field of requiredFields) {
    if (
      typeof data[field] !== "string" ||
      !data[field].trim()
    ) {
      return "تمام فیلدهای ضروری باید تکمیل شوند.";
    }
  }

  if (data.title.trim().length > 30) {
    return "عنوان آدرس حداکثر ۳۰ کاراکتر باشد.";
  }

  if (data.recipientName.trim().length > 60) {
    return "نام گیرنده بیش از حد طولانی است.";
  }

  const phone = normalizePhone(data.recipientPhone);

  if (!/^09\d{9}$/.test(phone)) {
    return "شماره موبایل معتبر نیست.";
  }

  if (!/^\d{10}$/.test(data.postalCode.trim())) {
    return "کد پستی باید ۱۰ رقم باشد.";
  }

  if (data.fullAddress.trim().length < 10) {
    return "آدرس کامل‌تر وارد کنید.";
  }

  return null;
}

export async function GET(request) {
  try {
    const auth = await requireUser(request);

    if (!auth.authorized) {
      return auth.response;
    }

    await connectToDatabase();

    const user = await User.findById(auth.token.id)
      .select("addresses")
      .lean();

    if (!user) {
      return Response.json(
        { message: "کاربر پیدا نشد." },
        { status: 404 }
      );
    }

    return Response.json(user.addresses || [], {
      status: 200,
    });
  } catch (error) {
    console.error("Get Addresses Error:", error);

    return Response.json(
      { message: "خطا در دریافت آدرس‌ها." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireUser(request);

    if (!auth.authorized) {
      return auth.response;
    }

    await connectToDatabase();

    const data = await request.json();

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return Response.json(
        { message: "اطلاعات ارسالی معتبر نیست." },
        { status: 400 }
      );
    }

    const validationError = validateAddress(data);

    if (validationError) {
      return Response.json(
        { message: validationError },
        { status: 400 }
      );
    }

    const user = await User.findById(auth.token.id);

    if (!user) {
      return Response.json(
        { message: "کاربر پیدا نشد." },
        { status: 404 }
      );
    }

    const isFirstAddress = user.addresses.length === 0;

    const address = {
      title: data.title.trim(),
      recipientName: data.recipientName.trim(),
      recipientPhone: normalizePhone(data.recipientPhone),
      province: data.province.trim(),
      city: data.city.trim(),
      fullAddress: data.fullAddress.trim(),
      postalCode: data.postalCode.trim(),
      isDefault: isFirstAddress || data.isDefault === true,
    };

    if (address.isDefault) {
      user.addresses.forEach((item) => {
        item.isDefault = false;
      });
    }

    user.addresses.push(address);

    await user.save();

    return Response.json(
      {
        message: "آدرس با موفقیت ثبت شد.",
        addresses: user.addresses,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Address Error:", error);

    return Response.json(
      { message: "خطا در ثبت آدرس." },
      { status: 500 }
    );
  }
}

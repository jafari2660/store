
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
  const fields = [
    "title",
    "recipientName",
    "recipientPhone",
    "province",
    "city",
    "fullAddress",
    "postalCode",
  ];

  for (const field of fields) {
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

  if (!/^09\d{9}$/.test(normalizePhone(data.recipientPhone))) {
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

async function getUserAndAddress(request, addressId) {
  const auth = await requireUser(request);

  if (!auth.authorized) {
    return {
      error: auth.response,
    };
  }

  await connectToDatabase();

  const user = await User.findById(auth.token.id);

  if (!user) {
    return {
      error: Response.json(
        { message: "کاربر پیدا نشد." },
        { status: 404 }
      ),
    };
  }

  const address = user.addresses.id(addressId);

  if (!address) {
    return {
      error: Response.json(
        { message: "آدرس پیدا نشد." },
        { status: 404 }
      ),
    };
  }

  return { user, address };
}

export async function PUT(request, { params }) {
  try {
    const { addressId } = await params;

    const result = await getUserAndAddress(
      request,
      addressId
    );

    if (result.error) return result.error;

    const { user, address } = result;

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

    address.title = data.title.trim();
    address.recipientName = data.recipientName.trim();
    address.recipientPhone = normalizePhone(data.recipientPhone);
    address.province = data.province.trim();
    address.city = data.city.trim();
    address.fullAddress = data.fullAddress.trim();
    address.postalCode = data.postalCode.trim();

    if (data.isDefault === true) {
      user.addresses.forEach((item) => {
        item.isDefault = false;
      });

      address.isDefault = true;
    }

    await user.save();

    return Response.json(
      {
        message: "آدرس ویرایش شد.",
        addresses: user.addresses,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Edit Address Error:", error);

    return Response.json(
      { message: "خطا در ویرایش آدرس." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { addressId } = await params;

    const result = await getUserAndAddress(
      request,
      addressId
    );

    if (result.error) return result.error;

    const { user, address } = result;

    user.addresses.forEach((item) => {
      item.isDefault = false;
    });

    address.isDefault = true;

    await user.save();

    return Response.json(
      {
        message: "آدرس پیش‌فرض تغییر کرد.",
        addresses: user.addresses,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Set Default Address Error:", error);

    return Response.json(
      { message: "خطا در انتخاب آدرس پیش‌فرض." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { addressId } = await params;

    const result = await getUserAndAddress(
      request,
      addressId
    );

    if (result.error) return result.error;

    const { user, address } = result;

    const wasDefault = address.isDefault;

    address.deleteOne();

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    return Response.json(
      {
        message: "آدرس حذف شد.",
        addresses: user.addresses,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete Address Error:", error);

    return Response.json(
      { message: "خطا در حذف آدرس." },
      { status: 500 }
    );
  }
}

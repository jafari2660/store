import connectToDatabase from "@/app/lib/db";
import User from "@/models/User";
import { requireUser } from "@/app/lib/auth";

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export async function GET(request) {
  try {
    const auth = await requireUser(request);
    if (!auth.authorized) return auth.response;

    await connectToDatabase();
    const user = await User.findById(auth.token.id)
      .select("name phone email createdAt")
      .lean();

    if (!user) return Response.json({ message: "کاربر پیدا نشد." }, { status: 404 });

    return Response.json(user, { status: 200 });
  } catch (error) {
    console.error("Get My Profile Error:", error);
    return Response.json({ message: "خطا در دریافت اطلاعات حساب." }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const auth = await requireUser(request);
    if (!auth.authorized) return auth.response;

    await connectToDatabase();
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ message: "اطلاعات ارسالی معتبر نیست." }, { status: 400 });
    }

    const name = body.name;
    const email = body.email;

    if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 30) {
      return Response.json({ message: "نام باید بین ۳ تا ۳۰ کاراکتر باشد." }, { status: 400 });
    }

    if (email !== undefined && email !== null && typeof email !== "string") {
      return Response.json({ message: "ایمیل معتبر نیست." }, { status: 400 });
    }

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (normalizedEmail && !validEmail(normalizedEmail)) {
      return Response.json({ message: "آدرس ایمیل معتبر نیست." }, { status: 400 });
    }

    if (normalizedEmail) {
      const duplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: auth.token.id },
      }).select("_id");

      if (duplicate) {
        return Response.json({ message: "این ایمیل قبلاً ثبت شده است." }, { status: 409 });
      }
    }

    const update = { name: name.trim() };
    const updateQuery = { $set: update };
    if (normalizedEmail) update.email = normalizedEmail;
    else updateQuery.$unset = { email: 1 };

    const user = await User.findByIdAndUpdate(auth.token.id, updateQuery, {
      new: true,
      runValidators: true,
    }).select("name phone email createdAt");

    if (!user) return Response.json({ message: "کاربر پیدا نشد." }, { status: 404 });

    return Response.json({ message: "اطلاعات حساب با موفقیت ذخیره شد.", user }, { status: 200 });
  } catch (error) {
    console.error("Update My Profile Error:", error);
    if (error.code === 11000) {
      return Response.json({ message: "این ایمیل قبلاً ثبت شده است." }, { status: 409 });
    }
    return Response.json({ message: "خطا در ذخیره اطلاعات حساب." }, { status: 500 });
  }
}

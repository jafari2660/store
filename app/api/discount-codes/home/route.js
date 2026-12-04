import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";
import DiscountCode from "@/models/DiscountCode";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import { isPlainObject, readText } from "@/app/lib/validation";


export async function POST(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({ req, ...authOptions });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "برای اعمال کد تخفیف باید وارد شوید" },
        { status: 401 },
      );
    }

   let body;

try {
  body = await req.json();
} catch {
  return NextResponse.json({ error: "بدنه درخواست معتبر نیست" }, { status: 400 });
}

if (!isPlainObject(body)) {
  return NextResponse.json({ error: "اطلاعات ارسالی معتبر نیست" }, { status: 400 });
}

const code = readText(body.code, { min: 1, max: 40 });

if (!code) {
  return NextResponse.json({ error: "کد تخفیف معتبر نیست" }, { status: 400 });
}


    if (!code || code.trim() === "") {
      return NextResponse.json(
        { error: "کد تخفیف را وارد کنید" },
        { status: 400 },
      );
    }

    const discount = await DiscountCode.findOne({
  code: code.trim().toUpperCase(),
  isActive: true,
  expiresDate: { $gt: new Date() },
});

if (!discount) {
  return NextResponse.json(
    { error: "کد تخفیف معتبر نیست یا تاریخ انقضای آن گذشته است" },
    { status: 400 },
  );
}

    let cart = await Cart.findOne({ user: session.user.id }).populate(
      "items.product",
    );

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 },
      );
    }

    const totalPrice = cart.items.reduce((total, item) => {
      const product = item.product;

      if (!product) return total;

      const price =
        product.discountPrice != null &&
        Number(product.discountPrice) < Number(product.price)
          ? Number(product.discountPrice)
          : Number(product.price) || 0;

      return total + price;
    }, 0);

    if (totalPrice === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 },
      );
    }

    const discountAmount = (totalPrice * discount.percentage) / 100;

    cart.discountPrice = discountAmount;
    await cart.save();

    const updatedCart = await Cart.findOne({ user: session.user.id });

    return NextResponse.json({
      percentage: discount.percentage,
      discountPrice: updatedCart.discountPrice,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "مشکلی در اعمال کد تخفیف پیش آمده است" },
      { status: 500 },
    );
  }
}

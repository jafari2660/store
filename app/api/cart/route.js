
import connectToDatabase from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export async function GET(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({ req, ...authOptions });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "لطفا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    let cart = await Cart.findOne({
      user: session.user.id,
    }).populate("items.product");

    if (!cart) {
      cart = new Cart({
        user: session.user.id,
        items: [],
      });
      await cart.save();
    }

    return NextResponse.json(cart);
  } catch (error) {
    console.error("GET CART ERROR:", error);

    return NextResponse.json(
      { error: "خطایی در سبد خرید رخ داده است" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({ req, ...authOptions });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "لطفا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "شناسه محصول ارسال نشده است" },
        { status: 400 }
      );
    }

    const product = await Product.findById(productId);

    if (!product) {
      return NextResponse.json(
        { error: "محصول مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    if (product.stock !== true) {
      return NextResponse.json(
        { error: "این محصول ناموجود است" },
        { status: 400 }
      );
    }

    let cart = await Cart.findOne({
      user: session.user.id,
    });

    if (!cart) {
      cart = new Cart({
        user: session.user.id,
        items: [],
      });
    }

    const existingItem = cart.items.find((item) => {
      return item.product.toString() === productId;
    });

    if (existingItem) {
      return NextResponse.json(
        { error: "این محصول قبلاً به سبد خرید اضافه شده است" },
        { status: 409 }
      );
    }

    cart.items.push({
      product: productId,
    });

    await cart.save();

    return NextResponse.json(
      {
        message: "محصول با موفقیت به سبد خرید اضافه شد",
        cart,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("ADD TO CART ERROR:", error);

    return NextResponse.json(
      { error: "خطایی در افزودن محصول به سبد خرید رخ داده است" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectToDatabase();

    const session = await getServerSession({ req, ...authOptions });

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "لطفا وارد حساب کاربری خود شوید" },
        { status: 401 }
      );
    }

    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "شناسه محصول ارسال نشده است" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({
      user: session.user.id,
    });

    if (!cart) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 404 }
      );
    }

    cart.items = cart.items.filter((item) => {
      return item.product.toString() !== productId;
    });

    await cart.save();

    return NextResponse.json(cart);
  } catch (error) {
    console.error("DELETE CART ERROR:", error);

    return NextResponse.json(
      { error: "خطایی در حذف محصول از سبد خرید رخ داده است" },
      { status: 500 }
    );
  }
}


import connectToDatabase from "@/app/lib/db";
import Product from "@/models/Product";
import { NextResponse } from "next/server";

const LIMIT = 12;

const TYPES = ["popular", "latest", "discounted"];

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request) {
  try {
    const searchParams = new URL(request.url).searchParams;

    const requestedType = searchParams.get("type") || "latest";
    const type = TYPES.includes(requestedType) ? requestedType : null;

    if (!type) {
      return NextResponse.json(
        { message: "نوع فهرست کتاب‌ها معتبر نیست." },
        { status: 400 }
      );
    }

    const pageValue = Number(searchParams.get("page") || 1);

    const page =
      Number.isInteger(pageValue) && pageValue > 0
        ? pageValue
        : 1;

    await connectToDatabase();

    const matchFilter = {
      isActive: true,
      saleStatus: true,
    };

    const filterStages = [
      { $match: matchFilter },
      {
        $addFields: {
          effectivePrice: {
            $cond: [
              {
                $and: [
                  { $ne: ["$discountPrice", null] },
                  { $lt: ["$discountPrice", "$price"] },
                ],
              },
              "$discountPrice",
              "$price",
            ],
          },
        },
      },
      {
        $addFields: {
          isDiscounted: {
            $lt: ["$effectivePrice", "$price"],
          },
        },
      },
      ...(type === "discounted"
        ? [{ $match: { isDiscounted: true } }]
        : []),
    ];

    const countResult = await Product.aggregate([
      ...filterStages,
      { $count: "total" },
    ]);

    const totalItems = countResult[0]?.total || 0;

    const totalPages = Math.ceil(totalItems / LIMIT);

    const currentPage = Math.min(
      page,
      Math.max(totalPages, 1)
    );

    const sortOptions = {
      popular: { views: -1, _id: -1 },
      latest: { createdAt: -1, _id: -1 },
      discounted: { createdAt: -1, _id: -1 },
    };

    const products = await Product.aggregate([
      ...filterStages,
      { $sort: sortOptions[type] },
      { $skip: (currentPage - 1) * LIMIT },
      { $limit: LIMIT },
      {
        $project: {
          name: 1,
          image: 1,
          price: 1,
          discountPrice: 1,
          effectivePrice: 1,
          isDiscounted: 1,
          stock: 1,
          views: 1,
          fileTypes: 1,
          createdAt: 1,
        },
      },
    ]);

    return NextResponse.json(
      {
        products,
        pagination: {
          currentPage,
          totalPages,
          totalItems,
          limit: LIMIT,
          hasNextPage: currentPage < totalPages,
          hasPreviousPage: currentPage > 1,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/books ERROR:", error);

    return NextResponse.json(
      { message: "خطا در دریافت فهرست کتاب‌ها." },
      { status: 500 }
    );
  }
}

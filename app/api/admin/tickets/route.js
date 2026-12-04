
import { NextResponse } from "next/server";
import connectDB from "@/app/lib/db";
import Ticket from "@/models/Ticket";
import { requireAdmin } from "@/app/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const auth = await requireAdmin(request);

if (!auth.authorized) {
  return auth.response;
}

    await connectDB();

    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const filter = {};

    const allowedStatuses = [
      "open",
      "waiting_admin",
      "answered",
      "closed",
    ];

    if (status && status !== "all") {
      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { message: "وضعیت نامعتبر است" },
          { status: 400 }
        );
      }

      filter.status = status;
    }

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { subject: { $regex: safeSearch, $options: "i" } },
        { ticketCode: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const tickets = await Ticket.find(filter)
      .populate("user", "name phone")
      .select("-messages")
      .sort({ lastMessageAt: -1 })
      .limit(100)
      .lean();

    const counts = await Ticket.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    return NextResponse.json({
      tickets,
      counts,
    });
  } catch (error) {
    console.error("ADMIN GET TICKETS:", error);

    return NextResponse.json(
      { message: "خطا در دریافت تیکت‌ها" },
      { status: 500 }
    );
  }
}

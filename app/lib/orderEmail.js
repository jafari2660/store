import Order from "@/models/Order";
import User from "@/models/User";
import { sendEmail } from "@/app/lib/email";

export async function sendOrderPaidEmail(orderId) {
  const staleBefore = new Date(Date.now() - 5 * 60 * 1000);

  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      paymentStatus: "paid",
      emailSentAt: null,
      $or: [
        { emailSendingAt: null },
        { emailSendingAt: { $lt: staleBefore } },
      ],
    },
    { $set: { emailSendingAt: new Date() } },
    { new: true }
  );

  if (!order) return false;

  try {
    const user = await User.findById(order.user).select("email name");

    if (!user?.email) {
      await Order.updateOne(
        { _id: order._id },
        { $unset: { emailSendingAt: 1 } }
      );
      return false;
    }

    const subject = `ثبت سفارش ${order.orderCode}`;
    const text = [
      `سلام ${user.name || "کاربر"} عزیز`,
      "",
      "پرداخت سفارش شما با موفقیت انجام شد.",
      `کد سفارش: ${order.orderCode}`,
      `مبلغ پرداختی: ${Number(order.finalPrice).toLocaleString("fa-IR")} تومان`,
      "",
      "از خرید شما سپاسگزاریم.",
    ].join("\n");

    await sendEmail(user.email, subject, text);

    await Order.updateOne(
      { _id: order._id },
      {
        $set: { emailSentAt: new Date() },
        $unset: { emailSendingAt: 1 },
      }
    );

    return true;
  } catch (error) {
    await Order.updateOne(
      { _id: order._id },
      { $unset: { emailSendingAt: 1 } }
    );

    throw error;
  }
}
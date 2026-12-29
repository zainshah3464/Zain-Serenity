import dbConnect from "./dbConnect";
import Booking from "@/models/Booking";
import HousekeepingTask from "@/models/HousekeepingTask";

const PENDING_HOLD_MS = 30 * 60 * 1000;

export async function expireStalePendingBookings(now = new Date()): Promise<void> {
  await dbConnect();
  const expiryCutoff = new Date(now.getTime() - PENDING_HOLD_MS);
  await Booking.updateMany(
    {
      status: "pending",
      $or: [
        { expiresAt: { $lte: now } },
        { expiresAt: { $exists: false }, createdAt: { $lte: expiryCutoff } },
      ],
    },
    { $set: { status: "expired", expiredAt: now } },
  );
}

export async function isRoomAvailable(
  roomId: string,
  checkIn: Date,
  checkOut: Date
): Promise<boolean> {
  await dbConnect();
  await expireStalePendingBookings();
  const checkoutRecoveryPending = await Booking.exists({
    roomId,
    status: "checked_out",
    checkoutRecoveryPending: true,
  });
  if (checkoutRecoveryPending) return false;
  const openHousekeepingTask = await HousekeepingTask.exists({ roomId, status: { $in: ["needs_cleaning", "in_progress", "maintenance"] } });
  if (openHousekeepingTask) return false;
  const overlappingBooking = await Booking.findOne({
    roomId,
    status: { $in: ["pending", "confirmed", "checked_in"] },
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  }).select("_id").lean();
  return !overlappingBooking;
}

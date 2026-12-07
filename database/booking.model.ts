import mongoose, { Schema, Document, Types, SaveOptions } from "mongoose";
import Event from "./event.model";

/** Interface defining the shape of a Booking document */
export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Simple email format validation using a standard regex pattern.
 * Covers common email structures without being overly restrictive.
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event reference is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      validate: {
        validator: (value: string) => isValidEmail(value),
        message: "{VALUE} is not a valid email address.",
      },
    },
  },
  {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Index on eventId for faster queries when fetching bookings by event
BookingSchema.index({ eventId: 1 });
BookingSchema.index({ eventId: 1, email: 1 }, { unique: true, name: "uniq_event_email" });

/**
 * Pre-save hook: verify that the referenced event exists before creating a booking.
 * Prevents orphaned bookings pointing to non-existent events.
 */
BookingSchema.pre("save", async function (this: IBooking, _opts: SaveOptions) {
  if (this.isNew || this.isModified("eventId")) {
    const event = await Event.findById(this.eventId);

    if (!event) {
      throw new Error(`Event with ID ${this.eventId} not found. Cannot create booking.`);
    }
  }
});

export default mongoose.models.Booking || mongoose.model<IBooking>("Booking", BookingSchema);

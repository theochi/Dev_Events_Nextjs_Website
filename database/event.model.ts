import mongoose, { Schema, Document, Types, SaveOptions } from "mongoose";

/** Interface defining the shape of an Event document */
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Convert a title into a URL-friendly slug.
 * Lowercases the string, replaces spaces and special characters with hyphens,
 * and removes consecutive or trailing hyphens.
 */
function toSlug(title: string): string {
  return (
    title
      .toLowerCase()
      // Replace spaces and common separators with a single hyphen
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      // Remove leading/trailing hyphens
      .replace(/^-+|-+$/g, "")
  );
}

/**
 * Normalize a date string to ISO format (YYYY-MM-DD).
 * Accepts common formats like DD/MM/YYYY, MM-DD-YYYY, or already-ISO strings.
 */
function normalizeDate(dateStr: string): string {
  const input = dateStr.trim();
  const dayFirstMatch = input.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const monthFirstMatch = input.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  const isoMatch = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  let year: number;
  let month: number;
  let day: number;

  if (dayFirstMatch) {
    day = Number(dayFirstMatch[1]);
    month = Number(dayFirstMatch[2]);
    year = Number(dayFirstMatch[3]);
  } else if (monthFirstMatch) {
    month = Number(monthFirstMatch[1]);
    day = Number(monthFirstMatch[2]);
    year = Number(monthFirstMatch[3]);
  } else if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else {
    throw new Error(`Invalid date format: "${dateStr}". Use ISO format (YYYY-MM-DD).`);
  }

  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) {
    throw new Error(`Invalid date format: "${dateStr}". Use ISO format (YYYY-MM-DD).`);
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Normalize time to 24-hour HH:MM format.
 * Accepts formats like "09:00 AM PST", "10:30", or "14:00".
 */
function normalizeTime(timeStr: string): string {
  // Strip timezone suffixes (e.g., "PST", "EST", "SGT")
  const cleaned = timeStr.trim().replace(/\s+(?!AM\b|PM\b)[A-Z]{2,4}$/i, "").trim();

  const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) {
    throw new Error(`Invalid time format: "${timeStr}". Use HH:MM or HH:MM AM/PM.`);
  }

  const [, hoursStr, minutes, period] = match;
  let hours = parseInt(hoursStr, 10);
  const minute = parseInt(minutes, 10);

  if (minute > 59 || (period ? hours < 1 || hours > 12 : hours > 23)) {
    throw new Error(`Invalid time format: "${timeStr}". Use HH:MM or HH:MM AM/PM.`);
  }

  // Convert 12-hour to 24-hour format
  if (period) {
    const isPM = period.toUpperCase() === "PM";
    if (isPM && hours < 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },
    overview: {
      type: String,
      required: [true, "Event overview is required"],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Event image is required"],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Event venue is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },
    date: {
      type: String,
      required: [true, "Event date is required"],
    },
    time: {
      type: String,
      required: [true, "Event time is required"],
    },
    mode: {
      type: String,
      required: [true, "Event mode is required"],
      enum: {
        values: ["online", "offline", "hybrid"],
        message: "{VALUE} is not a valid mode. Use online, offline, or hybrid.",
      },
      trim: true,
    },
    audience: {
      type: String,
      required: [true, "Event audience is required"],
      trim: true,
    },
    agenda: {
      type: [String],
      required: [true, "Event agenda is required"],
      validate: {
        validator: (agenda: string[]) => agenda.length > 0,
        message: "Agenda must contain at least one item.",
      },
    },
    organizer: {
      type: String,
      required: [true, "Event organizer is required"],
      trim: true,
    },
    tags: {
      type: [String],
      required: [true, "Event tags are required"],
    },
  },
  {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Generate a unique index on the slug field for fast lookups
EventSchema.index({ slug: 1 });

/**
 * Pre-save hook: auto-generate slug, normalize date and time before saving.
 * Slug is only regenerated when the title changes to preserve existing URLs.
 */
EventSchema.pre("save", function (this: IEvent, _opts: SaveOptions) {
  // Regenerate slug only if the title has been modified
  if (this.isModified("title")) {
    this.slug = toSlug(this.title);
  }

  // Normalize date to ISO format (YYYY-MM-DD)
  if (this.isModified("date")) {
    this.date = normalizeDate(this.date);
  }

  // Normalize time to 24-hour HH:MM format
  if (this.isModified("time")) {
    this.time = normalizeTime(this.time);
  }
});

export default mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

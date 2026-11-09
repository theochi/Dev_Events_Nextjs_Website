'use client';

import Link from "next/link";
import Image from 'next/image';
import posthog from "posthog-js";
import { posthogLog } from "@/lib/posthog-logs";

interface Props {
    title: string
    image: string
    slug: string
    location: string
    date: string
    time: string
}

const EventCard = ({ title, image, slug, location, time, date}: Props) => {
    const handleEventSelect = () => {
        if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
            posthog.capture("event_selected", { event_slug: slug });
            posthogLog.info("Featured event selected", { event_slug: slug });
        }
    };

    return (
        <Link href={`/events/${slug}`} id="event-card" onClick={handleEventSelect}> {/*slug is here so it can be pointed to */}
            <Image src={image} alt={title} width={410} height={410} className="poster" />

            <div className="flex flex-row gap-2">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p>{location}</p>
            </div>
            <p className="title">{title}</p>

            <div className="datetime">
                <div>
                    <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                    <p>{date}</p>
                </div>
                <div>
                    <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                    <p>{time}</p>
                </div>
            </div>
        </Link>
    )
}

export default EventCard

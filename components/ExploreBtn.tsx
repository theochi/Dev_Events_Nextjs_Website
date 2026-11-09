'use client';

import Image from 'next/image';
import posthog from "posthog-js";
import { posthogLog } from "@/lib/posthog-logs";

const ExploreBtn = () => {
    const handleExploreClick = () => {
        console.log('CLICK ');

        if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
            posthog.capture("explore_events_clicked");
            posthogLog.info("Explore events CTA activated", {
                interaction: "explore_events",
            });
        }
    };

    return (
        <button type='button' id="explore-btn" className="mt-7 mx-auto" onClick={handleExploreClick}>
            <a href="#events">
                Explore Events
                <Image src="/icons/arrow-down.svg" alt="arrow down" width={24} height={24} />
            </a>
        </button>
    )
}
export default ExploreBtn

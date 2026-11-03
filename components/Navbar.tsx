import Link from "next/link";

import Image from 'next/image';

const Navbar = () => {
    return (
        <header> {/* semantic */}
            <nav> {/*helps screen readers; improves web app and SEO; browser better understands elements for app*/}
                <Link href='/' className="logo">
                    <Image src="/icons/logo.png" alt="logo" width={24} height={24} />

                    <p>DevEvent</p> {/*appears next to logo*/}
                </Link>

                <ul> {/*links to point to new pages*/}
                    <Link href="/">Home</Link>
                    <Link href="/">Events</Link>
                    <Link href="/">Create Event</Link>
                </ul>
            </nav>
        </header>
    )
}

export default Navbar

export interface Event {
  title: string;
  image: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

export const events: Event[] = [
  {
    title: "React Conf 2026",
    image: "/images/event1.png",
    slug: "react-conf-2026",
    location: "San Francisco, CA",
    date: "2026-11-15",
    time: "09:00 AM PST",
  },
  {
    title: "NodeConf EU 2026",
    image: "/images/event2.png",
    slug: "nodeconf-eu-2026",
    location: "Tallinn, Estonia",
    date: "2026-11-20",
    time: "10:00 AM EET",
  },
  {
    title: "PyCon US 2026",
    image: "/images/event3.png",
    slug: "pycon-us-2026",
    location: "Salt Lake City, UT",
    date: "2026-12-05",
    time: "08:30 AM MST",
  },
  {
    title: "HackMIT 2026",
    image: "/images/event4.png",
    slug: "hackmit-2026",
    location: "Cambridge, MA",
    date: "2026-11-28",
    time: "06:00 PM EST",
  },
  {
    title: "AWS re:Invent 2026",
    image: "/images/event5.png",
    slug: "aws-reinvent-2026",
    location: "Las Vegas, NV",
    date: "2026-12-01",
    time: "09:00 AM PST",
  },
  {
    title: "JSConf Asia 2026",
    image: "/images/event6.png",
    slug: "jsconf-asia-2026",
    location: "Singapore",
    date: "2026-12-10",
    time: "09:30 AM SGT",
  },
];

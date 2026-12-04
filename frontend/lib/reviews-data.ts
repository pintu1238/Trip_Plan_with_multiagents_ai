export type Review = {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
};

export const REVIEWS: Review[] = [
  {
    id: "1",
    name: "Priya Sharma",
    role: "Travel blogger · Mumbai",
    text: "I planned a full Japan itinerary in one prompt. The day-by-day section was actually usable — not generic fluff.",
    rating: 5,
  },
  {
    id: "2",
    name: "Rahim Khan",
    role: "Guest user · Dhaka",
    text: "No sign-up needed to try it. I generated a Dubai plan, tweaked it with a follow-up message, and exported PDF for my family.",
    rating: 5,
  },
  {
    id: "3",
    name: "Elena Morris",
    role: "Digital nomad",
    text: "Love that flight tool output shows beside the final answer. You can tell the AI isn't making up random flight numbers.",
    rating: 5,
  },
  {
    id: "4",
    name: "James Okafor",
    role: "Product designer",
    text: "Fast.",
    rating: 5,
  },
  {
    id: "5",
    name: "Sofia Ahmed",
    role: "Teacher · London",
    text: "Used guest mode for a school trip brainstorm, then signed up to save three variants on the dashboard. Smooth flow.",
    rating: 5,
  },
  {
    id: "6",
    name: "Marco Chen",
    role: "Couple travel · @tripfor2",
    text: "We asked for Thailand under a tight budget and got hotel neighborhoods we hadn't considered. The budget section in the final plan helped us decide fast.",
    rating: 5,
  },
  {
    id: "7",
    name: "Anika Das",
    role: "First-time flyer",
    text: "The multi-agent steps made it feel like something was actually happening instead of staring at a blank loader.",
    rating: 4,
  },
  {
    id: "8",
    name: "Tom Wright",
    role: "Backpacker",
    text: "Thread follow-ups work. I changed dates mid-conversation and the new plan still referenced our original constraints.",
    rating: 5,
  },
  {
    id: "9",
    name: "Yuki Tanaka",
    role: "Travel planner enthusiast",
    text: "Compared TripMate with generic chatbots — this one structures output like a real briefing doc. PDF export is clean enough to share on WhatsApp.",
    rating: 5,
  },
  {
    id: "10",
    name: "Fatima Noor",
    role: "Family trips · UAE",
    text: "Default airport in settings saved time. I didn't have to repeat 'from Dubai' in every message.",
    rating: 5,
  },
  {
    id: "11",
    name: "Chris Palmer",
    role: "Consultant",
    text: "Solid for work travel sketches. Not a booking engine — and that's fine. It's an AI planner that respects tool limits.",
    rating: 4,
  },
  {
    id: "12",
    name: "Nadia L.",
    role: "Guest → Pro user",
    text: "Started as guest on mobile, signed up later, and my saved trips showed on desktop. Exactly what I wanted from a SaaS trip tool.",
    rating: 5,
  },
  {
    id: "13",
    name: "Hassan Ali",
    role: "Student",
    text: "Free to try is honest. No card upfront.",
    rating: 5,
  },
  {
    id: "14",
    name: "Linda Vo",
    role: "Honeymoon planning",
    text: "We fed it a long prompt for Italy + Switzerland and the day-by-day section separated cities logically. Still double-checked hotels ourselves, but it cut planning time in half.",
    rating: 5,
  },
  {
    id: "15",
    name: "Omar H.",
    role: "Weekend trips",
    text: "Quick prompts on the planner page are a nice touch. One click and you're editing a real request.",
    rating: 5,
  },
  {
    id: "16",
    name: "Maya R.",
    role: "Travel agent trainee",
    text: "I use it to draft first versions for clients, then polish manually. The flight and hotel tool panels help me spot when data is thin.",
    rating: 4,
  },
];
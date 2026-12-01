export interface MotionDesign {
  slug: string;
  name: string;
  category: "Food & drink" | "Fashion" | "Hospitality";
  description: string;
  colour: string;
  tags: string[];
  features: string[];
  poster: string;
  film?: string;
  preview: string;
}

export const motionDesigns: MotionDesign[] = [
  {
    slug: "jollof-vibes",
    name: "Jollof Vibes",
    category: "Food & drink",
    description:
      "Big flavour. Even bigger personality. A food experience made to get people hungry.",
    colour: "#ad2c1c",
    tags: ["Restaurant", "Food", "Ghana", "Ordering", "Playful"],
    features: [
      "Scroll-led food reveal",
      "Customisable dishes",
      "Interactive demo basket",
    ],
    poster: "/media/showcase/jollof-vibes.webp",
    film: "/media/showcase/jollof-vibes.mp4",
    preview: "/showcases/jollof-vibes/index.html",
  },
  {
    slug: "offscript",
    name: "OFFSCRIPT",
    category: "Fashion",
    description:
      "A statement sneaker label with sculptural product moments and an unapologetic point of view.",
    colour: "#1458ed",
    tags: ["Sneakers", "Footwear", "Shop", "Sport", "Editorial"],
    features: [
      "Animated product spotlight",
      "Colour and size selection",
      "Demo shopping bag",
    ],
    poster: "/media/showcase/offscript.webp",
    film: "/media/showcase/offscript.mp4",
    preview: "/showcases/offscript/index.html",
  },
  {
    slug: "lincoln-hotel",
    name: "Lincoln Hotel",
    category: "Hospitality",
    description:
      "A slower kind of luxury. Cinematic spaces, warm light, and room to breathe.",
    colour: "#274a3c",
    tags: ["Hotel", "Travel", "Resort", "Luxury", "Cinematic"],
    features: [
      "Full-motion hotel scenes",
      "Room discovery",
      "Sample stay planner",
    ],
    poster: "/media/showcase/lincoln-hotel.webp",
    film: "/media/showcase/lincoln-hotel.mp4",
    preview: "/showcases/lincoln-hotel/index.html",
  },
];
export const designCategories = [
  "All designs",
  "Food & drink",
  "Fashion",
  "Hospitality",
  "Sports",
  "Lifestyle",
] as const;
export function searchDesigns(
  query: string,
  category: string,
  savedOnly: boolean,
  saved: string[],
) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return motionDesigns.filter((design) => {
    const matchesCategory =
      category === "All designs" || category === design.category;
    const searchable = [
      design.name,
      design.category,
      design.description,
      ...design.tags,
    ]
      .join(" ")
      .toLowerCase();
    return (
      matchesCategory &&
      (!savedOnly || saved.includes(design.slug)) &&
      terms.every((term) => searchable.includes(term))
    );
  });
}

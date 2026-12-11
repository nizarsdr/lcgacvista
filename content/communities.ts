import type { Community } from "@/lib/types";

/**
 * Communities. Coordinates are public, community-level reference points.
 * Lines are short factual descriptions (PLACEHOLDER copy; Arabic needs review).
 */
export const communities: Community[] = [
  {
    slug: "downtown-dubai",
    emirate: "dubai",
    name: { en: "Downtown Dubai", ar: "وسط مدينة دبي" },
    coords: [25.1972, 55.2744],
    line: { en: "The city's vertical centre: towers around a boulevard and a lake.", ar: "المركز العمودي للمدينة: أبراج حول جادة وبحيرة." },
  },
  {
    slug: "palm-jumeirah",
    emirate: "dubai",
    name: { en: "Palm Jumeirah", ar: "نخلة جميرا" },
    coords: [25.1124, 55.139],
    line: { en: "A reclaimed island of fronds and a crescent, set into the Gulf.", ar: "جزيرة مستصلحة من سعف وهلال في مياه الخليج." },
  },
  {
    slug: "dubai-marina",
    emirate: "dubai",
    name: { en: "Dubai Marina", ar: "دبي مارينا" },
    coords: [25.0805, 55.1403],
    line: { en: "Towers on both banks of a three-kilometre canal, open to the sea.", ar: "أبراج على ضفتي قناة بطول ثلاثة كيلومترات مفتوحة على البحر." },
  },
  {
    slug: "business-bay",
    emirate: "dubai",
    name: { en: "Business Bay", ar: "الخليج التجاري" },
    coords: [25.1857, 55.2721],
    line: { en: "Offices and residences along the extended Dubai Water Canal.", ar: "مكاتب ومساكن على امتداد قناة دبي المائية." },
  },
  {
    slug: "saadiyat-island",
    emirate: "abu-dhabi",
    name: { en: "Saadiyat Island", ar: "جزيرة السعديات" },
    coords: [24.545, 54.434],
    line: { en: "Low density by the sea, beside the cultural district.", ar: "كثافة منخفضة على البحر بجوار المنطقة الثقافية." },
  },
  {
    slug: "al-marjan-island",
    emirate: "rak",
    name: { en: "Al Marjan Island", ar: "جزيرة المرجان" },
    coords: [25.683, 55.738],
    line: { en: "Four coral-shaped islands off the Ras Al Khaimah coast.", ar: "أربع جزر على شكل مرجان قبالة ساحل رأس الخيمة." },
  },
  {
    slug: "mina-al-arab",
    emirate: "rak",
    name: { en: "Mina Al Arab", ar: "ميناء العرب" },
    coords: [25.7, 55.83],
    line: { en: "Beach, lagoon and mangroves, with the Hajar range inland.", ar: "شاطئ وبحيرة وأشجار قرم، وجبال الحجر في الداخل." },
  },
];

export const communityBySlug = (slug: string) => communities.find((c) => c.slug === slug);

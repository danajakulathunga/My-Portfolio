export const educationData = [
  {
    number: "01",
    slug: "gce-ol",
    period: "2019",
    title: "GCE Ordinary Level (O/L)",
    institution: "Defense Services College, Colombo 02",
    detail: null,
  },
  {
    number: "02",
    slug: "gce-al",
    period: "2023",
    title: "GCE Advanced Level (A/L) – Commerce Stream with ICT",
    institution: "Defense Services College, Colombo 02",
    detail: null,
  },
  {
    number: "03",
    slug: "sliit-bsc-it",
    period: "2023 - 2027",
    title: "Higher Education",
    detail: "BSc (Hons) in IT Specializing in Information Technology",
    institution: "Sri Lanka Institute of Information Technology (SLIIT)",
  },
];

export const achievementsData = [
  {
    id: 1,
    slug: "web-design-for-beginners",
    title: "Web Design for Beginners",
    description:
      'I am happy to share that I have successfully completed the "Web Design for Beginners" Course conducted by the Centre for Open & Distance Learning(CODL) at the University of Moratuwa.',
    image: "1.webp",
  },
  {
    id: 2,
    slug: "front-end-web-development",
    title: "Front-End Web Development",
    description:
      "Proud to have completed the Front-End Web Development programme by the University of Moratuwa – Centre for Open & Distance Learning (CODL).",
    image: "2.webp",
  },
  {
    id: 3,
    slug: "python-for-beginners",
    title: "Python For Beginners",
    description:
      "I have successfully completed the “Python for Beginners” online course conducted by the University of Moratuwa in collaboration with DP Education.",
    image: "3.webp",
  },
  {
    id: 4,
    slug: "intro-to-ui-ux",
    title: "Introduction to UI/UX Design",
    description:
      "Completed the “Introduction to UI/UX Design” course by Alison, gaining a strong foundation in user-centered and intuitive design. Looking forward to applying creativity to build meaningful digital experiences.",
    image: "4.webp",
  },
  {
    id: 5,
    slug: "intro-to-c",
    title: "Introduction to C",
    description:
      "Successfully completed the “Introduction to C” course by Sololearn, gaining a strong foundation in C programming and core problem-solving concepts. Excited to apply these skills in future coding projects.",
    image: "5.webp",
  },
  {
    id: 6,
    slug: "flutter-mobile-app",
    title: "Mobile App Development with Flutter",
    description:
      'Completed the "Introduction to Mobile App Development with Flutter" course by Alison.com, building a strong foundation in cross-platform development and modern mobile app creation.',
    image: "6.webp",
  },
  {
    id: 7,
    slug: "mongodb-atlas-admin",
    title: "MongoDB Atlas Administrator Path",
    description:
      "Successfully completed the MongoDB Atlas Administrator Path by MongoDB, gaining hands-on expertise in cloud database deployment, cluster management, security, and performance optimization.",
    image: "7.webp",
  },
];

export function findAchievementBySlugOrId(slugOrId) {
  if (slugOrId === undefined || slugOrId === null) return undefined;
  const normalized = String(slugOrId).trim().toLowerCase();
  const bySlug = achievementsData.find((a) => a.slug.toLowerCase() === normalized);
  if (bySlug) return bySlug;
  const numericId = Number(normalized);
  if (!Number.isNaN(numericId)) {
    return achievementsData.find((a) => a.id === numericId);
  }
  return undefined;
}

export function getAchievementImageUrl(imageName) {
  return new URL(`../assets/images/Achievements/${imageName}`, import.meta.url).href;
}

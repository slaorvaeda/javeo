export const COLLECTIONS = [
  {
    key: "all",
    label: "All Formulations",
    anchor: "best-sellers",
    title: "Discover Our Best Sellers",
    subtitle: "Dermatologist-crafted clean formulations for radiant, balanced skin.",
    shopUrl: "/shop",
  },
  {
    key: "body-care",
    label: "Body care",
    anchor: "body-care",
    title: "Body Care Formulations",
    subtitle: "Deeply moisturizing herbal massage creams, calming shaving gels, and body essentials.",
    shopUrl: "/shop?category=body-care",
  },
  {
    key: "face-care",
    label: "Face care",
    anchor: "face-care",
    title: "Face Care Formulations",
    subtitle: "Signature facial kits, brightening bleaches, gentle cleansing milks, and face washes.",
    shopUrl: "/shop?category=face-care",
  },
  {
    key: "hair-care",
    label: "Hair care",
    anchor: "hair-care",
    title: "Hair Care Formulations",
    subtitle: "Intensive botox repair masks, keratin treatments, deep conditioners, and professional developers.",
    shopUrl: "/shop?category=hair-care",
  },
  {
    key: "essentials",
    label: "Essentials",
    anchor: "essentials",
    title: "Essentials & Daily Treatments",
    subtitle: "Pure rose extract skin toners, balancing astringents, and essential daily treatments.",
    shopUrl: "/shop?category=essentials",
  },
];

export function getProductCollection(product) {
  if (!product) return "face-care";
  const name = (product?.name || "").toLowerCase();
  const cat = (product?.categoryName || product?.category || "").toLowerCase();

  // 1. Hair care
  if (
    cat === "haircare" ||
    cat === "hair care" ||
    name.includes("hair") ||
    name.includes("botox") ||
    name.includes("keratin") ||
    name.includes("developer")
  ) {
    return "hair-care";
  }

  // 2. Body care
  if (
    cat === "bodycare" ||
    cat === "body care" ||
    cat === "scrub" ||
    name.includes("massage cream") ||
    name.includes("shaving gel") ||
    name.includes("body")
  ) {
    return "body-care";
  }

  // 3. Essentials & Treatments
  if (
    cat === "treatments" ||
    name.includes("toner") ||
    name.includes("astringent") ||
    name.includes("sun block")
  ) {
    return "essentials";
  }

  // 4. Face care (facial kits, face washes, bleaches, cleansing milk, face packs, facial gels)
  return "face-care";
}

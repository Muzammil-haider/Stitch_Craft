import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const catalog = [
  ["Embroidered Patches", "embroidered-patches", "Thread-led identity, stitched with dimension and detail.", ["Custom Logo Embroidered Patch", "Corporate Uniform Patch", "Sports Team Patch", "Motorcycle Club Patch", "Custom Name Patch", "Round Embroidered Patch"]],
  ["PVC Patches", "pvc-patches", "Weather-ready molded patches with crisp, dimensional forms.", ["2D PVC Patch", "3D PVC Patch", "Rubber Logo Patch", "Velcro Backed PVC Patch", "Flexible PVC Badge", "Custom PVC Key Fob"]],
  ["Woven Patches", "woven-patches", "Fine woven detail for lettering, labels and intricate artwork.", ["Fine Detail Woven Patch", "Custom Woven Label", "Small Text Woven Badge", "Woven Brand Emblem", "Merrowed Edge Woven Patch"]],
  ["Chenille Patches", "chenille-patches", "Soft, raised yarn textures with a classic varsity character.", ["Varsity Letter Chenille Patch", "Chenille Logo Patch", "Collegiate Mascot Patch", "Chenille Number Patch", "Layered Chenille Emblem"]],
  ["Leather Patches", "leather-patches", "Distinctive leather finishes for premium branded goods.", ["Genuine Leather Logo Patch", "Faux Leather Patch", "Embossed Leather Patch", "Laser Engraved Leather Patch", "Leather Hat Patch"]],
  ["Printed & Sublimated Patches", "printed-patches", "Color-rich printed fabric patches for artwork with fine gradients.", ["Sublimated Photo Patch", "Printed Fabric Patch", "Full Color Event Patch", "Heat Transfer Emblem", "Sublimated Team Badge"]],
  ["Custom Apparel", "custom-apparel", "Wearable brand essentials developed for teams and everyday use.", ["Custom Polo Shirt", "Custom T-Shirt", "Custom Hoodie", "Custom Sweatshirt", "Corporate Uniform", "Custom Sports Jersey", "Workwear Jacket", "Custom Jogger"]],
  ["Custom Headwear", "custom-headwear", "Headwear built around your fit, finish and embroidery.", ["Embroidered Baseball Cap", "Custom Trucker Hat", "Snapback Cap", "Custom Beanie", "Dad Hat", "Performance Running Cap", "Bucket Hat"]],
  ["Embroidery Digitizing Services", "embroidery-digitizing", "Production-ready stitch files prepared for clean machine embroidery.", ["Flat Embroidery Digitizing", "3D Puff Digitizing", "Logo Redraw & Digitizing"]],
] as const;

const slugify = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const stockByCategory: Record<string, string[]> = {
  "embroidered-patches": ["/images/stock/embroidery-detail.jpg", "/images/stock/denim-stitching.jpg", "/images/stock/embroidery-machine.jpg"],
  "pvc-patches": ["/images/stock/embroidery-machine.jpg", "/images/stock/apparel-studio.jpg", "/images/stock/denim-texture.jpg"],
  "woven-patches": ["/images/stock/denim-stitching.jpg", "/images/stock/designers-at-work.jpg", "/images/stock/embroidery-detail.jpg"],
  "chenille-patches": ["/images/stock/hoodie-portrait.jpg", "/images/stock/hoodie-style.jpg", "/images/stock/denim-stitching.jpg"],
  "leather-patches": ["/images/stock/denim-stitching.jpg", "/images/stock/denim-texture.jpg", "/images/stock/baseball-cap.jpg"],
  "printed-patches": ["/images/stock/tshirt-flatlay.jpg", "/images/stock/apparel-studio.jpg", "/images/stock/tee-cap-portrait.jpg"],
  "custom-apparel": ["/images/stock/tshirt-flatlay.jpg", "/images/stock/hoodie-style.jpg", "/images/stock/tee-cap-portrait.jpg", "/images/stock/designers-at-work.jpg"],
  "custom-headwear": ["/images/stock/baseball-cap.jpg", "/images/stock/streetwear-cap.jpg", "/images/stock/cap-portrait.jpg"],
  "embroidery-digitizing": ["/images/stock/embroidery-machine.jpg", "/images/stock/designers-at-work.jpg", "/images/stock/embroidery-detail.jpg"],
};

async function main() {
  for (let categoryIndex = 0; categoryIndex < catalog.length; categoryIndex++) {
    const [name, slug, description, products] = catalog[categoryIndex];
    const categoryPhotos = stockByCategory[slug];
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name, description, image: categoryPhotos[0] },
      create: { name, slug, description, image: categoryPhotos[0] },
    });
    for (let i = 0; i < products.length; i++) {
      const productName = products[i];
      const productSlug = slugify(productName);
      const image = categoryPhotos[i % categoryPhotos.length];
      const detailImage = categoryPhotos[(i + 1) % categoryPhotos.length];
      const isApparel = slug === "custom-apparel";
      const isDigitizing = slug === "embroidery-digitizing";
      const detail = `${productName} is a made-to-order ${name.toLowerCase()} option designed around your artwork, intended use and production requirements. Our team can help select suitable materials, dimensions and finishing details before production.`;
      await prisma.product.upsert({
        where: { slug: productSlug },
        update: { name: productName, shortDescription: `A made-to-order ${productName.toLowerCase()} designed around your brand.`, description: detail, image, gallery: JSON.stringify([image,detailImage]), categoryId: category.id },
        create: {
          name: productName, slug: productSlug, sku: `SC-${slug.slice(0, 3).toUpperCase()}-${String(categoryIndex * 10 + i + 1).padStart(3, "0")}`,
          shortDescription: `A made-to-order ${productName.toLowerCase()} designed around your brand.`, description: detail,
          image, gallery: JSON.stringify([image,detailImage]), materials: JSON.stringify(isApparel ? ["Cotton", "Cotton blend", "Performance fabric"] : ["Polyester thread", "Twill", "Custom finish"]),
          sizes: JSON.stringify(isApparel ? ["XS", "S", "M", "L", "XL", "2XL", "3XL"] : ["Custom dimensions"]),
          colors: JSON.stringify(["Custom color matching", "Natural", "Navy", "Black"]), shapes: JSON.stringify(isApparel || isDigitizing ? [] : ["Custom shape", "Circle", "Shield", "Rectangle"]),
          backingOptions: JSON.stringify(isApparel || isDigitizing ? [] : ["Sew-on", "Iron-on", "Hook and loop"]),
          customizationOptions: JSON.stringify(["Artwork placement", "Color selection", "Custom sizing"]),
          specifications: JSON.stringify([["Minimum order", isDigitizing ? "1 design" : "50 pieces"], ["Production estimate", "10–18 business days"], ["Sampling", "Available on request"]]),
          faqs: JSON.stringify([["Can I use my own artwork?", "Yes. Share your artwork and our team will review it before production."], ["Can I request a sample?", "Sample options can be discussed with your quotation."]]),
          minimumOrder: isDigitizing ? 1 : 50, productionDays: isDigitizing ? 3 : 14, featured: i === 0 || (categoryIndex === 0 && i === 2), popular: i < 2, published: true,
          seoTitle: `${productName} | StitchCraft`, seoDescription: detail.slice(0, 155), altText: `Stock photography for ${productName.toLowerCase()}`, categoryId: category.id,
        },
      });
    }
  }
  await prisma.brandSetting.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
  console.log(`Seeded ${await prisma.product.count()} demo products across ${await prisma.category.count()} categories.`);
}

main().finally(() => prisma.$disconnect());


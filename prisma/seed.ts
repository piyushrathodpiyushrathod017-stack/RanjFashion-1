import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, STORE_DEFAULT } from "@/types";

const prisma = new PrismaClient();

const SIZES = ["S", "M", "L", "XL"];
const COLORS = ["Black", "White", "Beige", "Red", "Navy"];

function skuFor(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(4, "0")}`;
}

function variantSku(sku: string, size: string, color: string): string {
  return `${sku}-${size}-${color}`;
}

async function main() {
  // ---- settings ----
  const settings = [
    { key: "store_name", value: STORE_DEFAULT.name },
    { key: "store_tagline", value: STORE_DEFAULT.tagline },
    { key: "whatsapp_number", value: STORE_DEFAULT.whatsappNumber },
    { key: "store_email", value: STORE_DEFAULT.email },
    { key: "store_address", value: STORE_DEFAULT.address },
    { key: "store_hours", value: STORE_DEFAULT.hours },
    {
      key: "store_description",
      value: STORE_DEFAULT.description,
    },
    { key: "default_language", value: "en" },
    { key: "instagram_url", value: "" },
    { key: "facebook_url", value: "" },
  ];
  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // ---- admin user ----
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD ?? "Ranj@2026", 12);
  await prisma.adminUser.upsert({
    where: { email: process.env.ADMIN_EMAIL ?? "admin@ranjfashion.in" },
    update: { passwordHash },
    create: {
      email: process.env.ADMIN_EMAIL ?? "admin@ranjfashion.in",
      passwordHash,
      name: "Administrator",
    },
  });

  // ---- categories ----
  const catMap = new Map<string, { id: string }>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {
        nameEn: c.nameEn,
        nameGu: c.nameGu,
        nameHi: c.nameHi,
        imageUrl: `/images/categories/${c.slug}.svg`,
        sortOrder: i + 1,
      },
      create: {
        slug: c.slug,
        nameEn: c.nameEn,
        nameGu: c.nameGu,
        nameHi: c.nameHi,
        imageUrl: `/images/categories/${c.slug}.svg`,
        sortOrder: i + 1,
      },
    });
    catMap.set(c.slug, cat);
  }

  // ---- products ----
  const products = [
    {
      cat: "mens-wear",
      prefix: "MW",
      n: 1,
      name: ["Premium Cotton Shirt", "પ્રીમિયમ કોટન શર્ટ", "प्रीमियम कॉटन शर्ट"],
      desc: ["A crisp premium cotton shirt for everyday elegance.", "રોજგાર માટે એક ક્રિસ્પ પ્રીમિયમ કોટન શર્ટ.", "रोज़मर्रा की शान के लिए एक कुरकुरा प्रीमियम कॉटन शर्ट."],
      price: 1299, original: 1599, featured: true,
      img: "p01",
    },
    {
      cat: "mens-wear", prefix: "MW", n: 2,
      name: ["Slim Fit Denim Shirt", "સ્લિમ ફિટ ડેનિમ શર્ટ", "स्लिम फिट डेनिम शर्ट"],
      desc: ["Classic slim-fit denim shirt that never goes out of style.", "એક ક્લાસિક સ્લિમ-ફિટ ડેનિમ શર્ટ જે કદી ખરાબ ન થાય.", "एक क्लासिक स्लिम-फिट डेनिम शर्ट जो कभी पुराना नहीं होता."],
      price: 1799, original: 2199, featured: true, img: "p02",
    },
    {
      cat: "mens-wear", prefix: "MW", n: 3,
      name: ["Linen Casual Shirt", "લીનન કેઝ્યુઅલ શર્ટ", "लिनेन कैजुअल शर्ट"],
      desc: ["Breathable linen casual shirt for warm days.", "ગરમ દિવસો માટે શ્વાસ લઇ શકે તેવું લીનન કેઝ્યુઅલ શર્ટ.", "गर्म दिनों के लिए हवादार लिनेन कैजुअल शर्ट."],
      price: 1499, original: null, featured: false, img: "p03",
    },
    {
      cat: "womens-wear", prefix: "WW", n: 1,
      name: ["Floral Print Kurti", "ફ્લોરલ પ્રિન્ટ કુર્તી", "फ्लोरल प्रिंट कुर्ती"],
      desc: ["Elegant floral print kurti with matching bottom.", "મેચિંગ બોટમ સાથે એલેગન્ટ ફ્લોરલ પ્રિન્ટ કુર્તી.", "मिलते-जुलते बॉटम के साथ एक सुरुचिपूर्ण फ्लोरल प्रिंट कुर्ती."],
      price: 1199, original: 1499, featured: true, img: "p04",
    },
    {
      cat: "womens-wear", prefix: "WW", n: 2,
      name: ["Cotton Top Set", "કોટન ટોપ સેટ", "कॉटन टॉप सेट"],
      desc: ["Comfortable cotton top set for daily wear.", "દૈનિક પહેરાણ માટે આરામદાયક કોટન ટોપ સેટ.", "रोज़ाना पहनने के लिए आरामदायक कॉटन टॉप सेट."],
      price: 899, original: 1099, featured: false, img: "p05",
    },
    {
      cat: "womens-wear", prefix: "WW", n: 3,
      name: ["Summer Maxi Dress", "સમર મેક્સી ડ્રેસ", "समर मैक्सी ड्रेस"],
      desc: ["Flowy summer maxi dress in soft fabric.", "નરમ કપડામાં ફ્લોઇ સમર મેક્સી ડ્રેસ.", "नरम कपड़े में एक प्रवाहित समर मैक्सी ड्रेस."],
      price: 1699, original: 1999, featured: true, img: "p06",
    },
    {
      cat: "kids-wear", prefix: "KW", n: 1,
      name: ["Kids Cotton Tee", "બાળકોનું કોટન ટી", "बच्चों का कॉटन टी"],
      desc: ["Soft cotton tee for active kids.", "સક્રિય બાળકો માટે નરમ કોટન ટી.", "सक्रिय बच्चों के लिए नरम कॉटन टी."],
      price: 599, original: 799, featured: true, img: "p07",
    },
    {
      cat: "kids-wear", prefix: "KW", n: 2,
      name: ["Kids Denim Jacket", "બાળકોનું ડેનિમ જેકેટ", "बच्चों का डेनिम जैकेट"],
      desc: ["Stylish denim jacket for little ones.", "નાના બાળકો માટે સ્ટાઇલિશ ડેનિમ જેકેટ.", "छोटों के लिए स्टाइलिश डेनिम जैकेट."],
      price: 1299, original: null, featured: false, img: "p08",
    },
    {
      cat: "kids-wear", prefix: "KW", n: 3,
      name: ["Kids Party Dress", "બાળકોની પાર્ટી ડ્રેસ", "बच्चों की पार्टी ड्रेस"],
      desc: ["Adorable party dress for special occasions.", "વિશેધ અવસર માટે પ્રિય પાર્ટી ડ્રેસ.", "विशेष अवसरों के लिए प्यारी पार्टी ड्रेस."],
      price: 1099, original: 1399, featured: true, img: "p09",
    },
    {
      cat: "inner-wear", prefix: "IW", n: 1,
      name: ["Cotton Inner Vest", "કોટન અંદરનું વેસ્ટ", "कॉटन अंडरवेस्ट"],
      desc: ["Comfortable cotton inner vest for daily use.", "દૈનિક ઉપયોગ માટે આરામદાયક કોટન અંદરનું વેસ્ટ.", "रोज़ाना इस्तेमाल के लिए आरामदायक कॉटन अंडरवेस्ट."],
      price: 399, original: 549, featured: true, img: "p10",
    },
    {
      cat: "inner-wear", prefix: "IW", n: 2,
      name: ["Soft Inner Briefs", "સૉફ્ટ અંદરના શોર્ટ્સ", "सॉफ्ट अंडरवियर शॉर्ट्स"],
      desc: ["Soft breathable inner briefs.", "નરમ શ્વાસ લઇ શકે તેવા અંદરના શોર્ટ્સ.", "नरम हवादार अंडरवियर शॉर्ट्स."],
      price: 299, original: null, featured: false, img: "p11",
    },
    {
      cat: "inner-wear", prefix: "IW", n: 3,
      name: ["Inner Wear Combo", "અંદરના કપડાંનો કોમ્બો", "अंडरवियर कॉम्बो"],
      desc: ["Value inner wear combo pack.", "કિંમતી અંદરના કપડાંનો પેક.", "कीमती अंडरवियर कॉम्बो पैक."],
      price: 799, original: 999, featured: true, img: "p12",
    },
    {
      cat: "mens-wear", prefix: "MW", n: 4,
      name: ["Formal Oxford Shirt", "ફોર્મલ ઓક્સફોર્ડ શર્ટ", "फॉर्मल ऑक्सफोर्ड शर्ट"],
      desc: ["Sharp formal oxford shirt for office.", "ઓફિસ માટે એક તીવ્ર ફોર્મલ ઓક્સફોર્ડ શર્ટ.", "कार्यालय के लिए एक तेज फॉर्मल ऑक्सफोर्ड शर्ट."],
      price: 1899, original: 2299, featured: false, img: "p13",
    },
    {
      cat: "mens-wear", prefix: "MW", n: 5,
      name: ["Chino Trousers", "ચિનો ટ્રાઉઝર્સ", "चीनो ट्राउजर्स"],
      desc: ["Comfortable chino trousers for all seasons.", "તમામ ઋતુઓ માટે આરામદાયક ચિનો ટ્રાઉઝર્સ.", "सभी मौसम के लिए आरामदायक चीनो ट्राउजर्स."],
      price: 1399, original: 1699, featured: false, img: "p14",
    },
    {
      cat: "womens-wear", prefix: "WW", n: 4,
      name: ["Evening Gown", "ઇવનિંગ ગાઉન", "इवनिंग गाउन"],
      desc: ["Elegant evening gown for special nights.", "વિશેધ રાત્રિઓ માટે એલેગન્ટ ઇવનિંગ ગાઉન.", "विशेष रातों के लिए सुरुचिपूर्ण इवनिंग गाउन."],
      price: 2499, original: 2999, featured: false, img: "p15",
    },
    {
      cat: "womens-wear", prefix: "WW", n: 5,
      name: ["Silk Blouse", "સિલ્ક બ્લાઉઝ", "सिल्क ब्लाउज"],
      desc: ["Luxurious silk blouse with elegant fit.", "એલેગન્ટ ફિટ સાથે લક્ઝુરી સિલ્ક બ્લાઉઝ.", "सुरुचिपूर्ण फिट के साथ एक लग्जरी सिल्क ब्लाउज."],
      price: 1599, original: null, featured: false, img: "p16",
    },
    {
      cat: "kids-wear", prefix: "KW", n: 4,
      name: ["Kids Hoodie", "બાળકોનું હૂડી", "बच्चों का हूडी"],
      desc: ["Warm kids hoodie for cool evenings.", "ઠંડી સાંજ માટે ગરમ બાળકોનું હૂડી.", "ठंडी शाम के लिए गर्म बच्चों का हूडि."],
      price: 999, original: 1299, featured: false, img: "p17",
    },
    {
      cat: "kids-wear", prefix: "KW", n: 5,
      name: ["Kids Shorts Set", "બાળકોના શોર્ટ્સ સેટ", "बच्चों के शॉर्ट्स सेट"],
      desc: ["Comfortable kids shorts set for playtime.", "પ્લે ટાઇમ માટે આરામદાયક બાળકોના શોર્ટ્સ સેટ.", "प्ले टाइम के लिए आरामदायक बच्चों के शॉर्ट्स सेट."],
      price: 699, original: 899, featured: false, img: "p18",
    },
    {
      cat: "inner-wear", prefix: "IW", n: 4,
      name: ["Inner Wear Set", "અંદરના કપડાં સેટ", "अंडरवियर सेट"],
      desc: ["Complete inner wear set for daily comfort.", "દૈનિક આરામ માટે સંપૂર્ણ અંદરના કપડાં સેટ.", "रोज़मर्रा के आराम के लिए संपूर्ण अंडरवियर सेट."],
      price: 899, original: 1199, featured: false, img: "p19",
    },
    {
      cat: "inner-wear", prefix: "IW", n: 5,
      name: ["Premium Inner Vest", "પ્રીમિયમ અંદરનું વેસ્ટ", "प्रीमियम अंडरवेस्ट"],
      desc: ["Premium quality inner vest for all-day wear.", "સવાર-સાંજ પહેરાણ માટે પ્રીમિયમ ગુણવત્તાવાળું અંદરનું વેસ્ટ.", "सभी दिन पहनने के लिए प्रीमियम गुणवत्ता वाला अंडरवेस्ट."],
      price: 549, original: null, featured: false, img: "p20",
    },
  ];

  let seq = 1;
  for (const p of products) {
    const cat = catMap.get(p.cat)!;
    const sku = skuFor(p.prefix, seq++);
    const product = await prisma.product.create({
      data: {
        sku,
        slug: `${slugify(p.name[0])}-${sku.split("-")[1]}`,
        nameEn: p.name[0],
        nameGu: p.name[1],
        nameHi: p.name[2],
        descriptionEn: p.desc[0],
        descriptionGu: p.desc[1],
        descriptionHi: p.desc[2],
        sellingPrice: p.price,
        originalPrice: p.original,
        categoryId: cat.id,
        sizes: SIZES,
        colors: COLORS,
        isActive: true,
        isFeatured: p.featured,
      },
    });

    // images: 2 per product (primary + secondary), cycling p01..p20
    const img1 = `/images/products/${p.img}.svg`;
    const img2 = `/images/products/p${(((seq - 2) % 20) + 1).toString().padStart(2, "0")}.svg`;
    await prisma.productImage.create({
      data: { productId: product.id, url: img1, altText: `${p.name[0]} primary image`, sortOrder: 1, isPrimary: true },
    });
    await prisma.productImage.create({
      data: { productId: product.id, url: img2, altText: `${p.name[0]} secondary image`, sortOrder: 2, isPrimary: false },
    });

    // variants matrix S/M/L/XL x colors
    let vseq = 1;
    for (const size of SIZES) {
      for (const color of COLORS) {
        // varied stock: featured items more stock
        const stock = p.featured ? (vseq % 5) * 3 + 2 : (vseq % 4) * 2;
        await prisma.productVariant.create({
          data: {
            productId: product.id,
            size,
            color,
            stockQuantity: stock,
            skuSuffix: variantSku(sku, size, color),
          },
        });
        vseq++;
      }
    }
  }

  console.log("Seed complete");
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/gi, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

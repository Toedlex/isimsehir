// api/urunler.js — Vercel Serverless Function
// Trendyol'dan güncel Türk ürünlerini (TL fiyat, görsel, gerçek ürün linki) çeker.
// Vercel ortamında CORS veya bot engeli olursa kesintisiz yedek havuzu döndürür.

const SEARCH_QUERIES = [
  "bluetooth kulaklık",
  "kahve makinesi",
  "oyuncu klavye",
  "spor ayakkabı",
  "akıllı saat",
  "parfüm",
  "sırt çantası",
  "airfryer",
  "termos",
  "mouse"
];

const FALLBACK_PRODUCTS = [
  {
    id: "tr_1",
    title: "Sony WH-1000XM4 Kablosuz Gürültü Engelleyici Kulak Üstü Kulaklık",
    description: "Çift sensörlü gürültü engelleme teknolojisi, 30 saate kadar pil ömrü ve çoklu cihaz bağlantısı.",
    category: "Teknoloji",
    brand: "Sony",
    price: 11499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Sony+WH-1000XM4"
  },
  {
    id: "tr_2",
    title: "Stanley Classic Vakumlu Paslanmaz Çelik Termos 1.0 Lt",
    description: "24 saate kadar sıcak/soğuk tutma kapasitesi, sızdırmaz kapak ve paslanmaz çelik gövde.",
    category: "Outdoor & Kamp",
    brand: "Stanley",
    price: 2299,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Stanley+Classic+Termos+1+Lt"
  },
  {
    id: "tr_3",
    title: "Logitech MX Master 3S Kablosuz Performans Mouse",
    description: "8000 DPI sensör, sessiz tıklama, MagSpeed elektromanyetik kaydırma tekerleği ve USB-C şarj.",
    category: "Bilgisayar",
    brand: "Logitech",
    price: 4299,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Logitech+MX+Master+3S"
  },
  {
    id: "tr_4",
    title: "Nike Air Force 1 '07 Erkek Günlük Spor Ayakkabı",
    description: "Klasik deri saya, Nike Air yastıklama ve dayanıklı kauçuk dış taban.",
    category: "Giyim & Ayakkabı",
    brand: "Nike",
    price: 5499,
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Nike+Air+Force+1+07"
  },
  {
    id: "tr_5",
    title: "Philips 5000 Serisi Airfryer XXL Fritöz",
    description: "Rapid Air teknolojisi, 1.4 kg kapasite ve 7 ön ayarlı dokunmatik ekran.",
    category: "Küçük Ev Aletleri",
    brand: "Philips",
    price: 6899,
    image: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Philips+Airfryer+XXL"
  },
  {
    id: "tr_6",
    title: "Apple Watch SE (2. Nesil) GPS 44mm Akıllı Saat",
    description: "Retina ekran, çarpışma algılama, kalp atış hızı takibi ve 50m suya dayanıklılık.",
    category: "Teknoloji",
    brand: "Apple",
    price: 12999,
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Apple+Watch+SE+2+44mm"
  },
  {
    id: "tr_7",
    title: "Arzum Okka Minio Türk Kahvesi Makinesi",
    description: "Tek seferde 4 fincan kahve kapasitesi, taşma önleyici sistem ve sesli uyarı.",
    category: "Küçük Ev Aletleri",
    brand: "Arzum",
    price: 1399,
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Arzum+Okka+Minio"
  },
  {
    id: "tr_8",
    title: "Casio Vintage A168WA-1WDF Unisex Kol Saati",
    description: "Klasik retro dijital ekran, LED aydınlatma, paslanmaz çelik kordon ve alarm.",
    category: "Aksesuar",
    brand: "Casio",
    price: 1849,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600&q=80",
    sourceUrl: "https://www.trendyol.com/sr?q=Casio+A168WA-1WDF"
  }
];

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");

  try {
    const query = SEARCH_QUERIES[Math.floor(Math.random() * SEARCH_QUERIES.length)];
    const apiUrl = `https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr?q=${encodeURIComponent(query)}&pi=1&culture=tr-TR&userGenderId=1&pId=0&scoringAlgorithmId=2&categoryRelevancyEnabled=false&isLegalRequirementConfirmed=false&searchStrategyType=DEFAULT&productStampType=TypeA&fixAlgorithm=false&channelId=1`;

    const response = await fetch(apiUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Accept-Language": "tr-TR,tr;q=0.9"
      }
    });

    if (!response.ok) {
      throw new Error(`Trendyol API HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawProducts = data?.result?.products || [];

    const mapped = rawProducts
      .filter(p => p?.name && p?.price?.sellingPrice > 0 && p?.images?.[0] && p?.url)
      .slice(0, 24)
      .map(p => ({
        id: String(p.id),
        title: p.name,
        description: `${p.brand?.name ? p.brand.name + " markalı " : ""}${p.categoryName || "ürün"}. Gerçek mağaza satış fiyatını tahmin et.`,
        category: p.categoryName || "Genel",
        brand: p.brand?.name || "",
        price: Number(p.price.sellingPrice),
        image: p.images[0].startsWith("http")
          ? p.images[0]
          : `https://cdn.dsmcdn.com/${p.images[0].replace(/^\/+/, "")}`,
        sourceUrl: p.url.startsWith("http")
          ? p.url
          : `https://www.trendyol.com${p.url}`
      }));

    if (mapped.length >= 4) {
      return res.status(200).json({
        source: "live_trendyol",
        query,
        products: mapped
      });
    }

    throw new Error("Yeterli canlı ürün dönmedi.");
  } catch (err) {
    return res.status(200).json({
      source: "fallback_tr",
      products: FALLBACK_PRODUCTS
    });
  }
}
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import Review from "../models/Review.js";
import Question from "../models/Question.js";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";

dotenv.config();

const IMG = {
  phone: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80","https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&q=80","https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&q=80","https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80"],
  laptop: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80","https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80","https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80","https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80"],
  audio: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80","https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80","https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80"],
  men: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80","https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80","https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80"],
  women: ["https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80","https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80","https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80","https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80"],
  home: ["https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&q=80","https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&q=80","https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80","https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80"],
  appliances: ["https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&q=80","https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80","https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80","https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&q=80"],
  gaming: ["https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80","https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?w=800&q=80","https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&q=80","https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80"],
  books: ["https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80","https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80","https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80","https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80"],
  fitness: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80","https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&q=80","https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=800&q=80","https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&q=80"],
};

const CATEGORIES = [
  { name: "Smartphones", slug: "smartphones", icon: "Smartphone", description: "5G Flagships, Budget Smartphones & Accessories", image: IMG.phone[0] },
  { name: "Laptops & Tablets", slug: "laptops-tablets", icon: "Laptop", description: "Ultrabooks, Gaming Laptops, iPads & Workstations", image: IMG.laptop[0] },
  { name: "Audio & Wearables", slug: "audio-wearables", icon: "Headphones", description: "ANC Headphones, TWS Earbuds, Smartwatches & Speakers", image: IMG.audio[0] },
  { name: "Men's Fashion", slug: "mens-fashion", icon: "Shirt", description: "Casuals, Streetwear, Sneakers & Denim", image: IMG.men[0] },
  { name: "Women's Fashion", slug: "womens-fashion", icon: "ShoppingBag", description: "Ethnic, Western, Handbags & Footwear", image: IMG.women[0] },
  { name: "Home & Kitchen", slug: "home-kitchen", icon: "Home", description: "Cookware, Coffee Makers, Decor & Lighting", image: IMG.home[0] },
  { name: "Large Appliances", slug: "appliances", icon: "Tv", description: "4K Smart TVs, ACs, Refrigerators & Washers", image: IMG.appliances[0] },
  { name: "Gaming & Gear", slug: "gaming", icon: "Gamepad2", description: "Consoles, Mechanical Keyboards, Mice & Monitors", image: IMG.gaming[0] },
  { name: "Books & Stationery", slug: "books", icon: "BookOpen", description: "Bestsellers, Tech Books, Fiction & Study Gear", image: IMG.books[0] },
  { name: "Fitness & Sports", slug: "fitness-sports", icon: "Dumbbell", description: "Dumbbells, Whey Protein, Yoga & Gym Essentials", image: IMG.fitness[0] },
];

const CATALOG_SPEC = {
  smartphones: [
    ["iPhone 16 Pro Max 256GB Titanium", "Apple", 144900, 134900, "6.9-inch Super Retina XDR, A18 Pro chip, 48MP Fusion camera"],
    ["Samsung Galaxy S25 Ultra 5G", "Samsung", 129999, 114999, "Snapdragon 8 Elite, 200MP Quad Telephoto, built-in S Pen"],
    ["OnePlus 13 5G (12GB/256GB)", "OnePlus", 69999, 62999, "Hasselblad Triple Camera, 6000mAh battery, 100W SuperVOOC"],
    ["Nothing Phone (3a) Pro 5G", "Nothing", 32999, 27999, "Glyph Interface, Periscope Telephoto, Clean Nothing OS"],
    ["Google Pixel 9 5G (256GB)", "Google", 79999, 68999, "Tensor G4, Gemini AI features, 7 years of OS updates"],
    ["Redmi Note 14 Pro+ 5G", "Xiaomi", 34999, 28999, "1.5K Curved AMOLED, IP68 rating, 200MP OIS Camera"],
    ["iQOO Neo 10R 5G Gaming Edition", "iQOO", 31999, 25999, "Snapdragon 8s Gen 3, 144Hz AMOLED, 6400mAh battery"],
    ["Motorola Edge 50 Fusion 5G", "Motorola", 25999, 20999, "pOLED 144Hz Display, Sony LYTIA 700C, Vegan Leather finish"],
    ["Realme GT 6T 5G (8GB/256GB)", "Realme", 35999, 27999, "6000 nits Hyper Display, 120W SUPERVOOC, Snapdragon 7+ Gen 3"],
  ],
  "laptops-tablets": [
    ["MacBook Air M3 13-inch (16GB/512GB)", "Apple", 134900, 119900, "Apple M3 chip, 18-hour battery, Liquid Retina Display"],
    ["ASUS ROG Strix G16 RTX 4060 Gaming Laptop", "ASUS", 149990, 124990, "Intel Core i7-13650HX, 16GB DDR5, 1TB SSD, 165Hz FHD+"],
    ["Lenovo ThinkPad E14 Gen 6 Business Laptop", "Lenovo", 84990, 66990, "AMD Ryzen 7, 16GB RAM, MIL-STD-810H durability, Backlit KB"],
    ["HP Pavilion Plus 14 OLED Evo", "HP", 96990, 79990, "2.8K OLED 120Hz display, Intel Core Ultra 5, 16GB LPDDR5X"],
    ["Dell XPS 13 9345 Snapdragon X Elite", "Dell", 159990, 139990, "AI PC with 45 TOPS NPU, Machined Aluminum, InfinityEdge"],
    ["Acer Nitro V 15 RTX 4050", "Acer", 89999, 71990, "Core i5 13th Gen, 16GB DDR5, 512GB Gen4 SSD, 144Hz IPS"],
    ["Apple iPad Air M2 11-inch Wi-Fi 128GB", "Apple", 59900, 54900, "Liquid Retina display, Apple Pencil Pro support, M2 power"],
    ["Samsung Galaxy Tab S9 FE+ (S Pen Included)", "Samsung", 55999, 41999, "12.4-inch 90Hz display, IP68 water resistant, DeX mode"],
    ["MSI Modern 15 Thin & Light Ultrabook", "MSI", 58990, 42990, "Intel Core i5-1335U, 16GB RAM, 512GB NVMe SSD, 1.7kg"],
  ],
  "audio-wearables": [
    ["Sony WH-1000XM5 Wireless ANC Headphones", "Sony", 34990, 26990, "Industry-leading noise cancellation, 30-hr battery, Multipoint"],
    ["Apple AirPods Pro (2nd Gen) USB-C", "Apple", 24900, 20990, "H2 chip, Adaptive Audio, Conversation Awareness, MagSafe"],
    ["Samsung Galaxy Buds3 Pro AI ANC", "Samsung", 19999, 15999, "24-bit Hi-Fi Audio, Blade Lights, Real-time Interpreter"],
    ["boAt Nirvana Ion ANC Pro TWS", "boAt", 6990, 2199, "120 Hours playback, 32dB ANC, LDAC Hi-Res Audio"],
    ["JBL Flip 6 Portable Waterproof Speaker", "JBL", 13999, 8999, "IP67 Waterproof & Dustproof, 12-hr playtime, PartyBoost"],
    ["Apple Watch Series 10 GPS 46mm", "Apple", 49900, 44900, "Thinnest Apple Watch, Wide-angle OLED, Sleep Apnea alerts"],
    ["Noise ColorFit Ultra 3 AMOLED Smartwatch", "Noise", 8999, 2799, "1.96-inch AMOLED, Bluetooth Calling, Metallic Strap"],
    ["Sennheiser Momentum 4 Wireless Over-Ear", "Sennheiser", 34990, 24990, "60-hour battery life, Audiophile 42mm transducers, aptX Adaptive"],
    ["OnePlus Bullets Wireless Z2 ANC Neckband", "OnePlus", 2499, 1799, "45dB Hybrid ANC, 10-min charge = 20 hrs playback, 12.4mm driver"],
  ],
  "mens-fashion": [
    ["Nike Air Force 1 '07 Classic Sneakers", "Nike", 9695, 7995, "Iconic leather upper, Air-Sole cushioning, pivot-circle outsole"],
    ["Levi's 511 Slim Fit Dark Indigo Jeans", "Levi's", 4599, 2499, "Stretch cotton denim, classic 5-pocket styling, mid-rise"],
    ["Allen Solly Slim Fit Oxford Cotton Shirt", "Allen Solly", 2599, 1399, "100% breathable cotton, button-down collar, office & casual"],
    ["Puma Men's Velocity Nitro 3 Running Shoes", "Puma", 12999, 6999, "NITROFOAM midsole, PUMAGRIP rubber traction, breathable mesh"],
    ["Roadster Heavyweight Oversized Graphic Tee", "Roadster", 1299, 599, "240 GSM pure combed cotton, drop-shoulder streetwear fit"],
    ["Jack & Jones Quilted Winter Bomber Jacket", "Jack & Jones", 5999, 2999, "Wind-resistant matte shell, ribbed cuffs, dual zip pockets"],
    ["Titan Neo Splash Quartz Analog Watch", "Titan", 6995, 5295, "Stainless steel case, 50m water resistance, mineral glass"],
    ["U.S. Polo Assn. Solid Cotton Polo T-Shirt", "U.S. Polo Assn.", 2199, 1199, "Pique knit cotton, embroidered crest, ribbed armbands"],
    ["Woodland Leather Outdoor Trekking Boots", "Woodland", 4995, 3495, "Genuine nubuck leather, lugged rubber sole, cushioned collar"],
  ],
  "womens-fashion": [
    ["Biba Embroidered Cotton Anarkali Kurta Set", "Biba", 4999, 2799, "Pure cotton kurta with palazzo & chiffon dupatta, festive wear"],
    ["Lavie Structured Tote Handbag", "Lavie", 3999, 1799, "Faux pebble leather, 14-inch laptop compartment, gold hardware"],
    ["Adidas Ultraboost Light Women's Running Shoes", "Adidas", 17999, 10999, "Light BOOST midsole, PRIMEKNIT+ upper, Continental rubber"],
    ["H&M Relaxed Fit High-Waist Wide Leg Jeans", "H&M", 2999, 1899, "100% rigid cotton denim, vintage wash, effortless drape"],
    ["Fossil Carlie Mini Rose Gold Mesh Watch", "Fossil", 11995, 7995, "28mm mother-of-pearl dial, stainless steel mesh bracelet"],
    ["Fabindia Handblock Printed Mulmul Dupatta", "Fabindia", 1990, 1290, "Artisan handblock print, featherlight breathable mulmul cotton"],
    ["Puma Women's Carina Street Platform Sneakers", "Puma", 5999, 3199, "SoftFoam+ sockliner, elevated platform sole, leather overlays"],
    ["Vero Moda Floral Wrap Midi Dress", "Vero Moda", 3699, 1849, "Flowy georgette fabric, tie-up waist, ruffled hem"],
    ["Ray-Ban Wayfarer UV Protected Sunglasses", "Ray-Ban", 9590, 7490, "100% UV400 G-15 green lenses, classic acetate frame"],
  ],
  "home-kitchen": [
    ["Philips Digital Air Fryer HD9252/90 (4.1L)", "Philips", 11995, 7499, "Rapid Air Technology, 90% less fat, 7 touch presets"],
    ["Prestige Svachh Popular 5L Pressure Cooker", "Prestige", 2895, 1899, "Deep lid spillage control, induction base, virgin aluminium"],
    ["AGARO Imperial Espresso Coffee Maker 15-Bar", "AGARO", 14999, 9499, "15-bar Italian pump, steam frother wand, stainless steel body"],
    ["Milton Thermosteel Flip Lid Flask 1000ml", "Milton", 1299, 899, "24-hour hot & cold insulation, rust-free 304 stainless steel"],
    ["Wipro Garnet 9W Smart LED Bulb (Pack of 2)", "Wipro", 1599, 849, "16 million RGB colors, Alexa & Google Home voice control"],
    ["Wakefit Orthopedic Memory Foam Mattress Queen", "Wakefit", 16999, 10999, "7-zone support, breathable removable cover, 10-year warranty"],
    ["Solimo 100% Cotton 210TC Double Bedsheet Set", "Solimo", 1999, 999, "Includes 2 pillow covers, fade-resistant geometric print"],
    ["Borosil Glass Mixing & Microwave Bowl Set (3 Pc)", "Borosil", 1650, 1099, "100% borosilicate glass, oven/microwave/freezer safe"],
    ["Dyson V8 Absolute Cord-Free Vacuum Cleaner", "Dyson", 43900, 29900, "40 mins fade-free suction, HEPA filtration, Detangling Motorbar"],
  ],
  appliances: [
    ["LG 55-inch 4K Ultra HD Smart OLED TV", "LG", 169990, 114990, "Self-lit OLED pixels, Dolby Vision IQ, α9 AI Processor, 120Hz"],
    ["Samsung 43-inch Crystal 4K Vivid Pro Smart TV", "Samsung", 46900, 31990, "Crystal Processor 4K, PurColor, Q-Symphony, Tizen OS"],
    ["Daikin 1.5 Ton 5 Star Inverter Split AC", "Daikin", 67200, 45490, "PM 2.5 filter, Dew Clean technology, 52°C ambient cooling"],
    ["Bosch 8 Kg 5 Star Front Load Washing Machine", "Bosch", 52990, 34990, "AI Active Water Plus, Anti-Tangle, Built-in Heater, EcoSilence"],
    ["Whirlpool 265L 3 Star Frost-Free Refrigerator", "Whirlpool", 33400, 24990, "Intellisense Inverter, Convertible 5-in-1 freezer modes"],
    ["IFB 30L Convection Microwave Oven", "IFB", 21490, 14990, "101 auto-cook menus, rotisserie, steam clean, child lock"],
    ["Atomberg Renesa 1200mm BLDC Ceiling Fan", "Atomberg", 5490, 3499, "Saves 65% electricity, remote control, LED speed indicator"],
    ["Kent Grand+ RO+UV+UF Water Purifier 9L", "Kent", 21000, 15499, "Zero water wastage tech, TDS controller, UV LED in tank"],
    ["Havells Adonia Spin 25L Storage Water Heater", "Havells", 17490, 11299, "Feroglas tech tank, color-changing LED temp ring, 5 Star"],
  ],
  gaming: [
    ["Sony PlayStation 5 Slim Console (Disc Edition)", "Sony", 54990, 49990, "1TB Custom SSD, 4K 120Hz ray tracing, DualSense haptic controller"],
    ["Razer BlackWidow V4 Mechanical Gaming Keyboard", "Razer", 18999, 13499, "Green Tactile Switches, Chroma RGB per-key, magnetic wrist rest"],
    ["Logitech G Pro X Superlight 2 Wireless Mouse", "Logitech", 16995, 12995, "60g ultralight, HERO 2 32K sensor, 95-hour battery life"],
    ["LG UltraGear 27-inch QHD 180Hz IPS Monitor", "LG", 32000, 21999, "1ms GtG, HDR10, AMD FreeSync & G-SYNC Compatible, Pivot stand"],
    ["HyperX Cloud III Wired Gaming Headset", "HyperX", 10990, 7499, "53mm angled drivers, DTS Headphone:X Spatial Audio, memory foam"],
    ["Cosmic Byte Ares Wireless Gamepad Controller", "Cosmic Byte", 2499, 1599, "Pressure-sensitive triggers, dual vibration, 2.4GHz USB dongle"],
    ["Green Soul Monster Ultimate Ergonomic Gaming Chair", "Green Soul", 29990, 16990, "4D armrests, 180° recline, breathable spandex + PU leather"],
    ["Nintendo Switch OLED Model (Neon Blue/Red)", "Nintendo", 36999, 28999, "7-inch OLED screen, 64GB storage, wide adjustable stand"],
    ["WD_BLACK SN850X 2TB NVMe Gen4 Gaming SSD", "Western Digital", 21500, 14999, "Up to 7300 MB/s read speed, PS5 & PC ready, Game Mode 2.0"],
  ],
  books: [
    ["Atomic Habits by James Clear (Paperback)", "Penguin", 799, 449, "Proven framework to build good habits & break bad ones — 20M+ sold"],
    ["Designing Data-Intensive Applications", "O'Reilly", 2299, 1599, "Martin Kleppmann's definitive guide to scalable distributed systems"],
    ["The Psychology of Money by Morgan Housel", "Jaico", 499, 299, "Timeless lessons on wealth, greed, and happiness"],
    ["Cracking the Coding Interview (6th Edition)", "CareerCup", 1499, 899, "189 programming questions & solutions for FAANG/tech interviews"],
    ["Ikigai: The Japanese Secret to a Long & Happy Life", "Random House", 599, 349, "International bestseller on purpose, flow, and mindfulness"],
    ["Clean Code by Robert C. Martin", "Pearson", 1299, 799, "Handbook of Agile software craftsmanship every developer needs"],
    ["Deep Work by Cal Newport", "Piatkus", 599, 329, "Rules for focused success in a distracted world"],
    ["Dune (Deluxe Collector's Edition Hardcover)", "Ace Books", 1899, 1249, "Frank Herbert's sci-fi masterpiece with stained edges"],
    ["Casio fx-991CW ClassWiz Scientific Calculator", "Casio", 1595, 1349, "540+ functions, natural textbook display, approved for engineering"],
  ],
  "fitness-sports": [
    ["Optimum Nutrition Gold Standard 100% Whey 2kg", "Optimum Nutrition", 8099, 6499, "24g protein, 5.5g BCAAs per scoop, Double Rich Chocolate"],
    ["MuscleBlaze Biozyme Performance Whey 1kg", "MuscleBlaze", 3299, 2299, "Clinically tested 50% higher protein absorption, Labdoor certified"],
    ["Boldfit Adjustable Dumbbell Set 20kg (Pair)", "Boldfit", 3999, 1999, "Anti-slip grip, spinlock collars, converts to barbell"],
    ["Yonex Astrox Attack 9 Badminton Racquet", "Yonex", 3190, 1799, "Graphite shaft, isometric head, pre-strung with full cover"],
    ["Cultsport 6mm Anti-Skid TPE Yoga Mat", "Cultsport", 1999, 999, "Dual-layer alignment lines, sweat-resistant, carry strap included"],
    ["Nivia Storm Football Size 5 (Rubberized)", "Nivia", 899, 549, "Moulded rubber outer, butyl bladder, suitable for hard ground"],
    ["Wellcore Pure Micronised Creatine Monohydrate 250g", "Wellcore", 1299, 799, "100% pure unflavoured creatine for strength & muscle recovery"],
    ["Strauss Heavy-Duty Pull-Up Bar for Doorway", "Strauss", 2499, 1299, "No-screw tension mount, foam grips, supports up to 150kg"],
    ["Garmin Forerunner 165 AMOLED GPS Running Watch", "Garmin", 33490, 27990, "Built-in GPS, training readiness, 11-day battery, heart rate"],
  ],
};

const IMG_KEY_MAP = { smartphones: "phone", "laptops-tablets": "laptop", "audio-wearables": "audio", "mens-fashion": "men", "womens-fashion": "women", "home-kitchen": "home", appliances: "appliances", gaming: "gaming", books: "books", "fitness-sports": "fitness" };

const buildVariants = (catSlug) => {
  if (catSlug === "smartphones") return [
    { label: "128GB • Obsidian Black", type: "Storage", colorHex: "#18181b", priceDelta: 0, stock: 25 },
    { label: "256GB • Emerald Mist", type: "Storage", colorHex: "#10b981", priceDelta: 5000, stock: 18 },
    { label: "512GB • Titanium Silver", type: "Storage", colorHex: "#a1a1aa", priceDelta: 12000, stock: 10 },
  ];
  if (catSlug === "laptops-tablets") return [
    { label: "16GB / 512GB SSD", type: "Config", priceDelta: 0, stock: 16 },
    { label: "16GB / 1TB SSD", type: "Config", priceDelta: 8000, stock: 12 },
  ];
  if (catSlug === "mens-fashion" || catSlug === "womens-fashion") return [
    { label: "S", type: "Size", priceDelta: 0, stock: 20 }, { label: "M", type: "Size", priceDelta: 0, stock: 30 },
    { label: "L", type: "Size", priceDelta: 0, stock: 25 }, { label: "XL", type: "Size", priceDelta: 0, stock: 15 },
  ];
  return [{ label: "Standard Edition", type: "Edition", priceDelta: 0, stock: 30 }, { label: "Pro Bundle (+Extended Care)", type: "Edition", priceDelta: 999, stock: 15 }];
};

const buildSpecs = (catSlug, brand, title) => {
  const common = [{ key: "Brand", value: brand }, { key: "Model", value: title.split(" ").slice(0, 4).join(" ") }, { key: "Country of Origin", value: "India" }, { key: "In The Box", value: "Main Unit, User Manual, Warranty Card" }];
  if (catSlug === "smartphones") return [...common, { key: "Network", value: "5G Dual SIM (SA/NSA)" }, { key: "Display", value: "120Hz AMOLED HDR10+" }];
  if (catSlug === "laptops-tablets") return [...common, { key: "OS", value: brand === "Apple" ? "macOS / iPadOS" : "Windows 11 Home" }, { key: "Connectivity", value: "Wi-Fi 6E, Bluetooth 5.3, USB-C" }];
  return [...common, { key: "Quality Check", value: "VoltKart Assured Multi-Point Verified" }];
};

const seed = async () => {
  try {
    await connectDB();
    await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({}), Coupon.deleteMany({}), Review.deleteMany({}), Question.deleteMany({}), Order.deleteMany({}), Cart.deleteMany({}), Wishlist.deleteMany({})]);

    const [adminHash, userHash] = await Promise.all([bcrypt.hash("Admin@123", 10), bcrypt.hash("User@123", 10)]);
    const [admin, sagar, priya] = await User.insertMany([
      { name: "VoltKart Admin", email: "admin@voltkart.in", passwordHash: adminHash, role: "admin", phone: "9811000001", isPrime: true, walletBalance: 10000, defaultPincode: "110001" },
      { name: "Sagar Pawar", email: "sagar@voltkart.in", passwordHash: userHash, role: "customer", phone: "9876543210", isPrime: true, walletBalance: 2500, defaultPincode: "110075", addresses: [
        { label: "Home", fullName: "Sagar Pawar", phone: "9876543210", line1: "Plot 42, Sector 12, Dwarka", line2: "Near Metro Station", city: "New Delhi", state: "Delhi", pincode: "110075", isDefault: true },
        { label: "College", fullName: "Sagar Pawar", phone: "9876543210", line1: "B.Tech Hostel Block A, Room 204", line2: "Knowledge Park", city: "Greater Noida", state: "Uttar Pradesh", pincode: "201310", isDefault: false },
      ]},
      { name: "Priya Sharma", email: "priya@voltkart.in", passwordHash: userHash, role: "customer", phone: "9820112233", isPrime: false, walletBalance: 750, defaultPincode: "400050", addresses: [
        { label: "Home", fullName: "Priya Sharma", phone: "9820112233", line1: "Flat 904, Emerald Heights, Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050", isDefault: true },
      ]},
    ]);

    const createdCats = await Category.insertMany(CATEGORIES);
    const catMap = Object.fromEntries(createdCats.map((c) => [c.slug, c]));
    const productsToCreate = [];
    let counter = 1;

    for (const [catSlug, items] of Object.entries(CATALOG_SPEC)) {
      const catDoc = catMap[catSlug];
      const imgPool = IMG[IMG_KEY_MAP[catSlug]];
      items.forEach(([title, brand, mrp, price, desc], idx) => {
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + counter;
        productsToCreate.push({
          title, slug, brand, sku: `VK-${catSlug.slice(0, 3).toUpperCase()}-${1000 + counter}`,
          category: catDoc._id, subCategory: catDoc.name,
          description: `${desc}. Engineered for everyday performance with genuine ${brand} quality, backed by VoltKart Assured fast shipping and hassle-free returns across India.`,
          highlights: [desc, `100% Authentic ${brand} product with GST Invoice`, "No-Cost EMI & Instant Bank Discounts available", "Eligible for VoltPlus Free Express Delivery"],
          specs: buildSpecs(catSlug, brand, title), mrp, price,
          discountPercent: Math.round(((mrp - price) / mrp) * 100),
          stock: counter % 11 === 0 ? 5 : 15 + ((counter * 13) % 70),
          soldCount: 45 + ((counter * 37) % 950),
          images: [imgPool[idx % imgPool.length], imgPool[(idx + 1) % imgPool.length], imgPool[(idx + 2) % imgPool.length]],
          variants: buildVariants(catSlug),
          seller: { name: idx % 2 === 0 ? "VoltKart Retail India" : "SuperComNet Authorized", rating: idx % 2 === 0 ? 4.8 : 4.6, fulfilledByVoltKart: true },
          isAssured: counter % 5 !== 0, isFlashDeal: idx === 0 || idx === 3, dealExpiresAt: new Date(Date.now() + 18 * 3600000),
          isFeatured: idx < 2, isBestseller: idx === 0 || idx === 1 || idx === 4,
          returnPolicy: "7 Days Service Center Replacement", warranty: "1 Year Manufacturer Warranty",
          deliveryDays: idx % 3 === 0 ? 1 : 2,
          rating: Math.min(4.9, Number((4.1 + ((counter * 7) % 9) * 0.1).toFixed(1))),
          numReviews: 12 + ((counter * 19) % 340),
          tags: [brand.toLowerCase(), catSlug, ...title.toLowerCase().split(" ").slice(0, 4)],
        });
        counter++;
      });
    }

    const createdProducts = await Product.insertMany(productsToCreate);

    await Coupon.insertMany([
      { code: "VOLT10", description: "10% instant discount up to ₹2,000 on orders above ₹999", discountType: "percent", discountValue: 10, minOrderAmount: 999, maxDiscount: 2000, expiresAt: new Date(Date.now() + 90 * 86400000) },
      { code: "FIRST500", description: "Flat ₹500 off on orders above ₹2,499", discountType: "flat", discountValue: 500, minOrderAmount: 2499, maxDiscount: 500, expiresAt: new Date(Date.now() + 90 * 86400000) },
      { code: "MEGA20", description: "20% off up to ₹5,000 on electronics & orders above ₹15,000", discountType: "percent", discountValue: 20, minOrderAmount: 15000, maxDiscount: 5000, expiresAt: new Date(Date.now() + 90 * 86400000) },
      { code: "STUDENT15", description: "15% Student Special discount up to ₹1,500 above ₹1,500", discountType: "percent", discountValue: 15, minOrderAmount: 1500, maxDiscount: 1500, expiresAt: new Date(Date.now() + 90 * 86400000) },
      { code: "FLASH1000", description: "Flat ₹1,000 off on orders above ₹9,999", discountType: "flat", discountValue: 1000, minOrderAmount: 9999, maxDiscount: 1000, expiresAt: new Date(Date.now() + 60 * 86400000) },
      { code: "SAVE100", description: "Flat ₹100 off on orders above ₹599", discountType: "flat", discountValue: 100, minOrderAmount: 599, maxDiscount: 100, expiresAt: new Date(Date.now() + 90 * 86400000) },
    ]);

    const p2 = createdProducts[18], p3 = createdProducts[54];
    await Order.insertMany([
      {
        orderNumber: "VK-2026-884120", invoiceNumber: "INV-VK-5541201", user: sagar._id,
        items: [{ product: p2._id, title: p2.title, brand: p2.brand, image: p2.images[0], variantLabel: "Standard Edition", price: p2.price, mrp: p2.mrp, quantity: 1 }],
        shippingAddress: sagar.addresses[0], paymentMethod: "UPI", paymentStatus: "paid",
        paymentDetails: { transactionId: "TXN99881234", summary: "sagar@okaxis" },
        pricing: { mrpTotal: p2.mrp, subtotal: p2.price, productDiscount: p2.mrp - p2.price, couponCode: "VOLT10", couponDiscount: 2000, deliveryFee: 0, taxAmount: Math.round((p2.price - 2000) - (p2.price - 2000) / 1.18), totalAmount: p2.price - 2000 },
        orderStatus: "delivered", estimatedDelivery: new Date(Date.now() - 2 * 86400000),
        trackingHistory: [
          { status: "placed", message: "Order placed online.", location: "New Delhi", timestamp: new Date(Date.now() - 5 * 86400000) },
          { status: "packed", message: "Packed at Delhi NCR Warehouse.", location: "Gurugram Hub", timestamp: new Date(Date.now() - 4 * 86400000) },
          { status: "shipped", message: "Dispatched via VoltKart Express.", location: "Delhi Sorting Hub", timestamp: new Date(Date.now() - 3 * 86400000) },
          { status: "delivered", message: "Delivered to Sagar Pawar.", location: "Dwarka, New Delhi", timestamp: new Date(Date.now() - 2 * 86400000) },
        ],
      },
      {
        orderNumber: "VK-2026-991042", invoiceNumber: "INV-VK-6612098", user: sagar._id,
        items: [{ product: p3._id, title: p3.title, brand: p3.brand, image: p3.images[0], variantLabel: "Standard Edition", price: p3.price, mrp: p3.mrp, quantity: 1 }],
        shippingAddress: sagar.addresses[0], paymentMethod: "CARD", paymentStatus: "paid",
        paymentDetails: { transactionId: "TXN99885511", summary: "HDFC Visa •••• 4242" },
        pricing: { mrpTotal: p3.mrp, subtotal: p3.price, productDiscount: p3.mrp - p3.price, couponCode: "", couponDiscount: 0, deliveryFee: 0, taxAmount: Math.round(p3.price - p3.price / 1.18), totalAmount: p3.price },
        orderStatus: "shipped", estimatedDelivery: new Date(Date.now() + 2 * 86400000),
        trackingHistory: [
          { status: "placed", message: "Order received by VoltKart.", location: "New Delhi", timestamp: new Date(Date.now() - 2 * 86400000) },
          { status: "confirmed", message: "Seller confirmed your order.", location: "Noida Fulfillment Center", timestamp: new Date(Date.now() - 36 * 3600000) },
          { status: "packed", message: "Package sealed & quality checked.", location: "Noida Fulfillment Center", timestamp: new Date(Date.now() - 24 * 3600000) },
          { status: "shipped", message: "In transit to Delhi Hub.", location: "NCR Express Line", timestamp: new Date(Date.now() - 6 * 3600000) },
        ],
      },
    ]);

    const sampleReviews = [], sampleQuestions = [];
    for (let i = 0; i < 15; i++) {
      const prod = createdProducts[i];
      sampleReviews.push(
        { product: prod._id, user: sagar._id, userName: sagar.name, rating: 5, title: "Genuine product & super fast VoltPlus delivery!", comment: `Been using the ${prod.title} for a week now. Packaging was tamper-proof and performance is top-notch.`, verifiedPurchase: true, helpfulVotes: [priya._id] },
        { product: prod._id, user: priya._id, userName: priya.name, rating: 4, title: "Value for money during the sale", comment: "Great build quality and looks sleek. Got extra discount with the VOLT10 coupon.", verifiedPurchase: false, helpfulVotes: [] }
      );
      sampleQuestions.push({ product: prod._id, user: priya._id, userName: priya.name, question: "Does this come with an official GST invoice and Indian brand warranty?", answers: [{ user: admin._id, userName: "VoltKart Retail India (Seller)", answer: "Yes! Every order includes a GST-compliant tax invoice and full Indian manufacturer warranty.", isSeller: true }] });
    }
    await Review.insertMany(sampleReviews);
    await Question.insertMany(sampleQuestions);
    await Wishlist.create({ user: sagar._id, products: [createdProducts[0]._id, createdProducts[9]._id, createdProducts[63]._id] });
    await User.findByIdAndUpdate(sagar._id, { recentlyViewed: [createdProducts[0]._id, createdProducts[2]._id, createdProducts[18]._id, createdProducts[64]._id] });

    console.log(`Seed complete: ${createdCats.length} categories, ${createdProducts.length} products, 6 coupons, 3 users, 2 orders.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) { console.error("Seed error:", err); process.exit(1); }
};
seed();

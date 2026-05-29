export interface Product {
  id: number;
  name: string;
  category: string;
  weight: string;
  price: number;
  originalPrice?: number;
  description: string;
  badge?: string;
  image: string;
  stock: number;
  rating: number;
  reviews: number;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Beras Pokea Premium",
    category: "Premium",
    weight: "5 kg",
    price: 85000,
    originalPrice: 95000,
    description: "Beras putih berkualitas tinggi dengan butiran panjang, pulen, dan harum. Cocok untuk sajian sehari-hari keluarga.",
    badge: "Terlaris",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80",
    stock: 150,
    rating: 4.9,
    reviews: 312,
  },
  {
    id: 2,
    name: "Beras Pokea Premium",
    category: "Premium",
    weight: "10 kg",
    price: 165000,
    originalPrice: 185000,
    description: "Kemasan ekonomis 10kg untuk kebutuhan keluarga besar. Kualitas premium, harga terjangkau.",
    badge: "Hemat",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80",
    stock: 80,
    rating: 4.8,
    reviews: 198,
  },
  {
    id: 3,
    name: "Beras Pokea Pulen",
    category: "Pulen",
    weight: "5 kg",
    price: 78000,
    description: "Beras pulen spesial dengan tekstur lembut dan lengket sempurna. Favorit untuk nasi tim dan bubur.",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80",
    stock: 200,
    rating: 4.7,
    reviews: 245,
  },
  {
    id: 4,
    name: "Beras Pokea Organik",
    category: "Organik",
    weight: "2 kg",
    price: 55000,
    description: "Beras organik bersertifikat, ditanam tanpa pestisida kimia. Sehat untuk keluarga dan ramah lingkungan.",
    badge: "Organik",
    image: "https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400&q=80",
    stock: 60,
    rating: 4.9,
    reviews: 89,
  },
  {
    id: 5,
    name: "Beras Pokea Organik",
    category: "Organik",
    weight: "5 kg",
    price: 120000,
    description: "Beras organik kemasan 5kg. Bebas bahan kimia, kaya nutrisi, dan aman untuk seluruh keluarga.",
    badge: "Organik",
    image: "https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400&q=80",
    stock: 45,
    rating: 4.9,
    reviews: 67,
  },
  {
    id: 6,
    name: "Beras Pokea Merah",
    category: "Spesial",
    weight: "2 kg",
    price: 62000,
    description: "Beras merah kaya serat dan antioksidan. Pilihan tepat untuk gaya hidup sehat dan diet seimbang.",
    badge: "Sehat",
    image: "https://images.unsplash.com/photo-1603358312842-dbb68e706f7a?w=400&q=80",
    stock: 75,
    rating: 4.6,
    reviews: 134,
  },
  {
    id: 7,
    name: "Beras Pokea Hitam",
    category: "Spesial",
    weight: "1 kg",
    price: 45000,
    description: "Beras hitam premium dengan kandungan anthocyanin tinggi. Super food untuk kesehatan optimal.",
    badge: "Super Food",
    image: "https://images.unsplash.com/photo-1603358312842-dbb68e706f7a?w=400&q=80",
    stock: 40,
    rating: 4.8,
    reviews: 56,
  },
  {
    id: 8,
    name: "Beras Pokea Pulen",
    category: "Pulen",
    weight: "10 kg",
    price: 148000,
    originalPrice: 165000,
    description: "Beras pulen 10kg untuk konsumsi bulanan. Hemat lebih banyak dengan kemasan besar.",
    badge: "Promo",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80",
    stock: 90,
    rating: 4.7,
    reviews: 178,
  },
];

export const categories = ["Semua", "Premium", "Pulen", "Organik", "Spesial"];

export const testimonials = [
  {
    id: 1,
    name: "Ibu Sari Dewi",
    location: "Jakarta Selatan",
    rating: 5,
    text: "Beras Pokea Premium benar-benar memuaskan! Nasinya pulen dan harum. Sudah langganan 2 tahun, kualitasnya konsisten.",
    avatar: "SD",
  },
  {
    id: 2,
    name: "Pak Hendra Kusuma",
    location: "Surabaya",
    rating: 5,
    text: "Pengiriman cepat, packaging rapi, dan yang paling penting berasnya bersih tanpa batu kerikil. Highly recommended!",
    avatar: "HK",
  },
  {
    id: 3,
    name: "Ibu Ratna Sari",
    location: "Bandung",
    rating: 5,
    text: "Beras organiknya enak banget dan terbukti bebas pestisida. Cocok untuk anak-anak yang butuh makanan sehat.",
    avatar: "RS",
  },
  {
    id: 4,
    name: "Pak Budi Santoso",
    location: "Medan",
    rating: 4,
    text: "Harga kompetitif untuk kualitas premium. Nasi pulen dan tidak mudah basi. Pasti order lagi!",
    avatar: "BS",
  },
];

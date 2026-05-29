import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, Star, Shield, Truck, Leaf, Award, MessageCircle, ChevronDown,
  Users, Package, ThumbsUp
} from "lucide-react";
import { products, testimonials } from "../data/products";
import ProductCard from "../components/ProductCard";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function Home() {
  const featured = products.filter((p) => p.badge).slice(0, 4);

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700 flex items-center pt-16">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div>
              <div className="inline-flex items-center gap-2 bg-green-700/50 backdrop-blur border border-green-500/30 text-green-200 text-sm px-4 py-1.5 rounded-full mb-6">
                <Leaf className="w-4 h-4" />
                100% Beras Asli Indonesia
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
                Beras Terbaik<br />
                <span className="text-green-300">untuk Keluarga</span><br />
                Terbaik Anda
              </h1>
              <p className="text-green-100 text-lg mb-8 leading-relaxed max-w-lg">
                CV Alena Jaya Bersaudara mempersembahkan Pokea — beras pilihan dengan kualitas premium,
                dipilih langsung dari sawah terbaik nusantara.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 bg-white text-green-800 font-bold px-6 py-3.5 rounded-full hover:bg-green-50 transition-colors shadow-lg"
                >
                  Belanja Sekarang <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-green-500/20 border border-green-400/40 text-white font-bold px-6 py-3.5 rounded-full hover:bg-green-500/30 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Chat WhatsApp
                </a>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 mt-10 pt-10 border-t border-green-700/50">
                {[
                  { icon: Users, value: "50.000+", label: "Pelanggan Puas" },
                  { icon: Package, value: "8 Varian", label: "Produk Unggulan" },
                  { icon: ThumbsUp, value: "14 Tahun", label: "Pengalaman" },
                ].map(({ icon: Icon, value, label }) => (
                  <div key={label} className="flex items-center gap-2.5">
                    <div className="w-10 h-10 bg-green-700/50 rounded-xl flex items-center justify-center">
                      <Icon className="w-5 h-5 text-green-300" />
                    </div>
                    <div>
                      <p className="font-black text-white text-lg leading-none">{value}</p>
                      <p className="text-green-300 text-xs mt-0.5">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Image */}
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-4 bg-green-500/20 rounded-full animate-pulse" />
                <img
                  src="https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80"
                  alt="Beras Pokea"
                  className="relative w-full h-full object-cover rounded-3xl shadow-2xl"
                />
                {/* Float card */}
                <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-4 shadow-xl flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                  </div>
                  <div>
                    <p className="font-black text-gray-800">4.9 / 5.0</p>
                    <p className="text-xs text-gray-500">dari 1.200+ ulasan</p>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-green-600 text-white rounded-2xl p-4 shadow-xl">
                  <p className="font-black text-2xl">85K</p>
                  <p className="text-xs text-green-200">mulai dari</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 animate-bounce">
          <ChevronDown className="w-6 h-6" />
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "Kualitas Terjamin", desc: "Lolos uji standar BPOM dan SNI", color: "text-blue-500 bg-blue-50" },
              { icon: Truck, title: "Pengiriman Cepat", desc: "Sampai dalam 1-3 hari kerja", color: "text-orange-500 bg-orange-50" },
              { icon: Leaf, title: "100% Alami", desc: "Bebas bahan pengawet kimia", color: "text-green-500 bg-green-50" },
              { icon: Award, title: "Penghargaan", desc: "Produk beras terbaik 2023", color: "text-purple-500 bg-purple-50" },
            ].map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="text-center p-5 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800 text-sm mb-1">{title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-green-600 font-semibold text-sm mb-1">Pilihan Terbaik</p>
              <h2 className="text-3xl font-black text-gray-900">Produk Unggulan</h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-green-600 font-semibold text-sm hover:gap-2.5 transition-all"
            >
              Lihat Semua <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80"
                alt="Sawah"
                className="w-full rounded-3xl shadow-xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-green-900/30 rounded-3xl" />
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-800">Langsung dari Petani</p>
                  <p className="text-sm text-gray-500">Mendukung pertanian lokal Indonesia</p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-green-600 font-semibold text-sm mb-2">Tentang Kami</p>
              <h2 className="text-3xl font-black text-gray-900 mb-4">
                CV Alena Jaya Bersaudara
              </h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Berdiri sejak 2010, CV Alena Jaya Bersaudara adalah perusahaan penggilingan dan distribusi
                beras terpercaya di Jawa Barat. Kami berkomitmen menghadirkan beras berkualitas tinggi
                langsung dari petani pilihan ke meja makan keluarga Indonesia.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Dengan brand unggulan <strong className="text-green-700">Pokea</strong>, kami telah melayani
                lebih dari 50.000 pelanggan setia di seluruh Indonesia, dari Sabang sampai Merauke.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { value: "14+", label: "Tahun Berpengalaman" },
                  { value: "50K+", label: "Pelanggan Setia" },
                  { value: "8", label: "Varian Produk" },
                  { value: "100%", label: "Puas Terjamin" },
                ].map(({ value, label }) => (
                  <div key={label} className="bg-green-50 rounded-xl p-4">
                    <p className="font-black text-2xl text-green-700">{value}</p>
                    <p className="text-sm text-gray-600">{label}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 bg-green-600 text-white font-bold px-6 py-3 rounded-full hover:bg-green-700 transition-colors"
              >
                Jelajahi Produk <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-gradient-to-br from-green-50 to-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-green-600 font-semibold text-sm mb-1">Ulasan Pelanggan</p>
            <h2 className="text-3xl font-black text-gray-900">Apa Kata Mereka?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-700 font-bold text-xs">{t.avatar}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-green-700 py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-black text-white mb-4">
            Siap Merasakan Beras Pokea?
          </h2>
          <p className="text-green-200 mb-8 text-lg">
            Pesan sekarang dan nikmati kemudahan belanja beras premium langsung ke rumah Anda.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-white text-green-800 font-bold px-7 py-3.5 rounded-full hover:bg-green-50 transition-colors shadow-lg"
            >
              Lihat Semua Produk <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-green-500 text-white font-bold px-7 py-3.5 rounded-full hover:bg-green-600 transition-colors border border-green-400"
            >
              <MessageCircle className="w-4 h-4" /> Hubungi via WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

import React from "react";
import { Link } from "react-router-dom";
import { Wheat, Phone, Mail, MapPin, Instagram, Facebook, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
                <Wheat className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-black text-xl text-white">Pokea</p>
                <p className="text-[9px] text-gray-500 -mt-0.5">CV Alena Jaya Bersaudara</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Menyediakan beras berkualitas tinggi untuk keluarga Indonesia sejak 2010.
              Dipercaya jutaan keluarga di seluruh nusantara.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://wa.me/6281234567890" target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-500 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-white mb-4">Navigasi</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Beranda", to: "/" },
                { label: "Produk", to: "/products" },
                { label: "Tentang Kami", to: "/#about" },
                { label: "Kontak", to: "/#contact" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm hover:text-green-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-bold text-white mb-4">Produk</h4>
            <ul className="space-y-2.5">
              {["Beras Premium", "Beras Pulen", "Beras Organik", "Beras Merah", "Beras Hitam"].map((p) => (
                <li key={p}>
                  <Link to="/products" className="text-sm hover:text-green-400 transition-colors">
                    {p}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div id="contact">
            <h4 className="font-bold text-white mb-4">Kontak Kami</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm">
                <MapPin className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Jl. Raya Pertanian No. 88, Kecamatan Sukamaju, Kabupaten Subang, Jawa Barat 41281</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <Phone className="w-4 h-4 text-green-500 flex-shrink-0" />
                <a href="tel:+6281234567890" className="hover:text-green-400 transition-colors">+62 812-3456-7890</a>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <Mail className="w-4 h-4 text-green-500 flex-shrink-0" />
                <a href="mailto:info@pokea.id" className="hover:text-green-400 transition-colors">info@pokea.id</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-gray-500">
            © 2024 CV Alena Jaya Bersaudara. Semua hak dilindungi.
          </p>
          <p className="text-xs text-gray-500">
            Beras Pokea — Kualitas Terjamin, Keluarga Bahagia
          </p>
        </div>
      </div>
    </footer>
  );
}

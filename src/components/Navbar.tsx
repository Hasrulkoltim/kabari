import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, Wheat } from "lucide-react";
import { useCart } from "../store/cart";

export default function Navbar() {
  const { count, dispatch } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const navLinks = [
    { label: "Beranda", to: "/" },
    { label: "Produk", to: "/products" },
    { label: "Tentang Kami", to: "/#about" },
    { label: "Kontak", to: "/#contact" },
  ];

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-md" : "bg-white/90 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center group-hover:bg-green-700 transition-colors">
              <Wheat className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <span className="font-black text-xl text-green-700">Pokea</span>
              <p className="text-[9px] text-gray-500 font-medium -mt-0.5 hidden sm:block">
                CV Alena Jaya Bersaudara
              </p>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-medium transition-colors hover:text-green-600 ${
                  location.pathname === l.to ? "text-green-600" : "text-gray-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Cart + Mobile Menu */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => dispatch({ type: "TOGGLE_DRAWER" })}
              className="relative p-2 rounded-full hover:bg-green-50 transition-colors"
              aria-label="Keranjang belanja"
            >
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-green-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>
            <Link
              to="/products"
              className="hidden md:inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
            >
              Beli Sekarang
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 py-3 space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block px-3 py-2 text-sm font-medium text-gray-700 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/products"
              className="block mt-2 text-center bg-green-600 text-white text-sm font-semibold px-4 py-2.5 rounded-full hover:bg-green-700 transition-colors"
            >
              Beli Sekarang
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

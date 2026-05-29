import React, { useState } from "react";
import { ShoppingCart, Star, Check } from "lucide-react";
import type { Product } from "../data/products";
import { useCart } from "../store/cart";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function ProductCard({ product }: { product: Product; key?: React.Key }) {
  const { dispatch } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    dispatch({ type: "ADD", product });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const badgeColors: Record<string, string> = {
    Terlaris: "bg-orange-500",
    Hemat: "bg-blue-500",
    Organik: "bg-green-600",
    Promo: "bg-red-500",
    Sehat: "bg-teal-500",
    "Super Food": "bg-purple-600",
  };

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:-translate-y-1">
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 h-48">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.badge && (
          <span
            className={`absolute top-3 left-3 ${
              badgeColors[product.badge] || "bg-gray-600"
            } text-white text-[11px] font-bold px-2.5 py-1 rounded-full`}
          >
            {product.badge}
          </span>
        )}
        {product.originalPrice && (
          <span className="absolute top-3 right-3 bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
            -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-gray-800 text-sm leading-tight">{product.name}</h3>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
            {product.weight}
          </span>
        </div>

        <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{product.description}</p>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-gray-700">{product.rating}</span>
          <span className="text-xs text-gray-400">({product.reviews} ulasan)</span>
        </div>

        {/* Price */}
        <div className="flex items-end justify-between">
          <div>
            <p className="font-black text-green-700 text-lg leading-none">{formatRupiah(product.price)}</p>
            {product.originalPrice && (
              <p className="text-xs text-gray-400 line-through mt-0.5">{formatRupiah(product.originalPrice)}</p>
            )}
          </div>
          <button
            onClick={handleAdd}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
              added
                ? "bg-green-600 text-white scale-95"
                : "bg-green-50 text-green-700 hover:bg-green-600 hover:text-white"
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" /> Ditambahkan
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" /> Tambah
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

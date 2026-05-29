import React from "react";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "../store/cart";
import { Link } from "react-router-dom";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function CartDrawer() {
  const { state, dispatch, total, count } = useCart();

  if (!state.isOpen) return null;

  const whatsappNumber = "6281234567890";
  const waMessage = encodeURIComponent(
    "Halo, saya ingin memesan:\n" +
      state.items
        .map((i) => `- ${i.product.name} ${i.product.weight} x${i.quantity}`)
        .join("\n") +
      `\n\nTotal: ${formatRupiah(total)}`
  );
  const waUrl = `https://wa.me/${whatsappNumber}?text=${waMessage}`;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
        onClick={() => dispatch({ type: "CLOSE_DRAWER" })}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-green-600" />
            <h2 className="font-bold text-lg text-gray-800">Keranjang Belanja</h2>
            {count > 0 && (
              <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                {count} item
              </span>
            )}
          </div>
          <button
            onClick={() => dispatch({ type: "CLOSE_DRAWER" })}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {state.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <p className="font-semibold text-gray-700">Keranjang masih kosong</p>
                <p className="text-sm text-gray-500 mt-1">Tambahkan produk untuk mulai belanja</p>
              </div>
              <Link
                to="/products"
                onClick={() => dispatch({ type: "CLOSE_DRAWER" })}
                className="bg-green-600 text-white font-semibold px-6 py-2.5 rounded-full hover:bg-green-700 transition-colors"
              >
                Lihat Produk
              </Link>
            </div>
          ) : (
            state.items.map((item) => (
              <div key={item.product.id} className="flex gap-3 bg-gray-50 rounded-xl p-3">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-800 truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-500">{item.product.weight}</p>
                  <p className="text-green-700 font-bold text-sm mt-1">
                    {formatRupiah(item.product.price)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          dispatch({ type: "UPDATE_QTY", id: item.product.id, quantity: item.quantity - 1 })
                        }
                        className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-green-400 transition-colors"
                      >
                        <Minus className="w-3 h-3 text-gray-600" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                      <button
                        onClick={() =>
                          dispatch({ type: "UPDATE_QTY", id: item.product.id, quantity: item.quantity + 1 })
                        }
                        className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-green-400 transition-colors"
                      >
                        <Plus className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>
                    <button
                      onClick={() => dispatch({ type: "REMOVE", id: item.product.id })}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {state.items.length > 0 && (
          <div className="border-t border-gray-100 p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Total</span>
              <span className="text-xl font-black text-green-700">{formatRupiah(total)}</span>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-xl transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              Order via WhatsApp
            </a>
            <Link
              to="/checkout"
              onClick={() => dispatch({ type: "CLOSE_DRAWER" })}
              className="flex items-center justify-center w-full border-2 border-green-600 text-green-700 font-bold py-3 rounded-xl hover:bg-green-50 transition-colors"
            >
              Checkout Lengkap
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

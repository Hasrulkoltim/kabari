import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, CheckCircle, Trash2, ArrowLeft } from "lucide-react";
import { useCart } from "../store/cart";

function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export default function Checkout() {
  const { state, dispatch, total } = useCart();
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", address: "", city: "", notes: "", payment: "transfer",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const waNumber = "6281234567890";
  const waMessage = encodeURIComponent(
    `Halo, saya ingin memesan Beras Pokea:\n\n` +
    state.items.map((i) => `- ${i.product.name} ${i.product.weight} x${i.quantity} = ${formatRupiah(i.product.price * i.quantity)}`).join("\n") +
    `\n\nTotal: ${formatRupiah(total)}\n` +
    `\nData Pengiriman:\nNama: ${form.name}\nNo. HP: ${form.phone}\nAlamat: ${form.address}, ${form.city}\n` +
    (form.notes ? `Catatan: ${form.notes}` : "") +
    `\nMetode Pembayaran: ${form.payment === "transfer" ? "Transfer Bank" : form.payment === "cod" ? "COD" : "QRIS"}`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (state.items.length === 0 && !submitted) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 flex flex-col items-center justify-center gap-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
          <Trash2 className="w-8 h-8 text-gray-400" />
        </div>
        <p className="font-semibold text-gray-700">Keranjang belanja kosong</p>
        <button onClick={() => navigate("/products")} className="bg-green-600 text-white font-semibold px-6 py-2.5 rounded-full hover:bg-green-700 transition-colors">
          Lihat Produk
        </button>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-black text-gray-900 mb-2">Pesanan Diterima!</h2>
          <p className="text-gray-500 max-w-sm">
            Terima kasih {form.name}! Lanjutkan via WhatsApp untuk konfirmasi dan pembayaran.
          </p>
        </div>
        <a
          href={`https://wa.me/${waNumber}?text=${waMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-green-500 text-white font-bold px-7 py-3.5 rounded-full hover:bg-green-600 transition-colors"
        >
          <MessageCircle className="w-5 h-5" /> Konfirmasi via WhatsApp
        </a>
        <button
          onClick={() => { dispatch({ type: "CLEAR" }); navigate("/"); }}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>
        <h1 className="text-2xl font-black text-gray-900 mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4">Data Pemesan</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Nama Lengkap *</label>
                  <input required name="name" value={form.name} onChange={handleChange} placeholder="Masukkan nama lengkap"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">No. WhatsApp *</label>
                  <input required name="phone" value={form.phone} onChange={handleChange} placeholder="08xx-xxxx-xxxx" type="tel"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Kota / Kabupaten *</label>
                  <input required name="city" value={form.city} onChange={handleChange} placeholder="Jakarta Selatan"
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Alamat Lengkap *</label>
                  <textarea required name="address" value={form.address} onChange={handleChange} rows={2} placeholder="Jl. Contoh No. 1, RT 01/RW 02, Kelurahan..."
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-600 mb-1.5 block">Catatan (opsional)</label>
                  <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Catatan tambahan untuk pesanan..."
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-800 mb-4">Metode Pembayaran</h2>
              <div className="space-y-2.5">
                {[
                  { value: "transfer", label: "Transfer Bank (BCA / Mandiri / BRI / BNI)" },
                  { value: "qris", label: "QRIS (GoPay / OVO / Dana / ShopeePay)" },
                  { value: "cod", label: "COD — Bayar di Tempat (area tertentu)" },
                ].map((opt) => (
                  <label key={opt.value} className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    form.payment === opt.value ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-green-300"
                  }`}>
                    <input type="radio" name="payment" value={opt.value} checked={form.payment === opt.value} onChange={handleChange} className="accent-green-600" />
                    <span className="text-sm font-medium text-gray-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl transition-colors text-base">
              Konfirmasi Pesanan
            </button>
          </form>

          {/* Order Summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 sticky top-20">
              <h2 className="font-bold text-gray-800 mb-4">Ringkasan Pesanan</h2>
              <div className="space-y-3 mb-4">
                {state.items.map((item) => (
                  <div key={item.product.id} className="flex gap-2.5">
                    <img src={item.product.image} alt={item.product.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">{item.product.name}</p>
                      <p className="text-xs text-gray-500">{item.product.weight} × {item.quantity}</p>
                      <p className="text-xs font-bold text-green-700">{formatRupiah(item.product.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold">{formatRupiah(total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Ongkir</span>
                  <span className="text-green-600 font-semibold">Gratis*</span>
                </div>
                <div className="flex justify-between font-black text-base pt-1 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-green-700">{formatRupiah(total)}</span>
                </div>
              </div>
              <p className="text-[10px] text-gray-400 mt-3">*Gratis ongkir untuk pembelian min. Rp 150.000 area Jabodetabek</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

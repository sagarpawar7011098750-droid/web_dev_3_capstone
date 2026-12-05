import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Star, ShoppingCart, Zap, Heart, Scale, ShieldCheck, Truck, RotateCcw, Award, ThumbsUp, MapPin, Tag, MessageSquare, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/CompareContext";
import { useToast } from "../context/ToastContext";
import ProductCard from "../components/ProductCard";
import { formatINR, formatDate, handleImgError } from "../utils/formatters";

export default function ProductDetail() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, pincode } = useAuth();
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { toggleCompare, isCompared } = useCompare();
  const { showToast } = useToast();

  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [pinInput, setPinInput] = useState(pincode);
  const [pinResult, setPinResult] = useState(null);
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [answerDrafts, setAnswerDrafts] = useState({});

  const loadProduct = useCallback(async () => {
    try { setLoading(true); const { data } = await api.get(`/products/${idOrSlug}`); setBundle(data); setActiveImg(0); setSelectedVariant(data.product?.variants?.[0] || null); }
    catch { setBundle(null); } finally { setLoading(false); }
  }, [idOrSlug]);

  useEffect(() => { loadProduct(); window.scrollTo({ top: 0, behavior: "smooth" }); }, [loadProduct]);

  const checkDelivery = async (e) => {
    e?.preventDefault();
    try { const { data } = await api.get(`/products/pincode/${pinInput}`); setPinResult(data); }
    catch (err) { setPinResult({ serviceable: false, message: err.response?.data?.message || "Invalid pincode" }); }
  };

  const handleBuyNow = () => {
    if (!user) { showToast("Please sign in to proceed with Buy Now.", "info"); navigate("/login"); return; }
    const p = bundle.product, delta = selectedVariant?.priceDelta || 0;
    navigate("/checkout", { state: { buyNowItem: { productId: p._id, title: p.title, brand: p.brand, image: p.images?.[0], price: p.price + delta, mrp: p.mrp + delta, quantity: qty, variantLabel: selectedVariant?.label || "" } } });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return showToast("Please log in to write a review.", "info");
    try { await api.post(`/products/${bundle.product._id}/reviews`, { rating: revRating, title: revTitle, comment: revComment }); showToast("Review submitted!"); setRevTitle(""); setRevComment(""); loadProduct(); }
    catch (err) { showToast(err.response?.data?.message || "Failed to post review", "error"); }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!user) return showToast("Log in to ask a question.", "info");
    try { await api.post(`/products/${bundle.product._id}/questions`, { question: questionText }); showToast("Question posted!"); setQuestionText(""); loadProduct(); }
    catch (err) { showToast(err.response?.data?.message || "Failed to post question", "error"); }
  };

  const handlePostAnswer = async (qId) => {
    if (!user) return showToast("Log in to answer.", "info");
    const ans = answerDrafts[qId];
    if (!ans?.trim()) return;
    await api.post(`/products/${bundle.product._id}/questions/${qId}/answers`, { answer: ans });
    showToast("Answer posted!"); setAnswerDrafts((p) => ({ ...p, [qId]: "" })); loadProduct();
  };

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-zinc-400">Loading product details...</div>;
  if (!bundle?.product) return <div className="mx-auto max-w-7xl px-4 py-16 text-center"><h2 className="text-xl font-bold text-white">Product Not Found</h2><Link to="/products" className="btn-primary mt-4">Back to Store</Link></div>;

  const { product, reviews, ratingBreakdown, questions, similar } = bundle;
  const delta = selectedVariant?.priceDelta || 0;
  const livePrice = product.price + delta, liveMrp = product.mrp + delta;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6">
      <nav className="flex items-center gap-2 text-xs text-zinc-400">
        <Link to="/" className="hover:text-emerald-400">Home</Link><span>/</span>
        <Link to={`/products?category=${product.category?.slug}`} className="hover:text-emerald-400">{product.category?.name}</Link><span>/</span>
        <span className="truncate text-zinc-200">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <img src={product.images?.[activeImg] || product.images?.[0]} alt={product.title} onError={handleImgError} className="aspect-square w-full object-cover" />
          </div>
          <div className="flex gap-2.5 overflow-x-auto">
            {(product.images || []).map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${activeImg === i ? "border-emerald-500" : "border-zinc-800 opacity-70"}`}><img src={img} alt="" onError={handleImgError} className="h-full w-full object-cover" /></button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button disabled={product.stock === 0} onClick={() => addToCart(product._id, qty, selectedVariant?.label || "")} className="btn-primary py-3.5"><ShoppingCart className="h-4 w-4" /> Add to Cart</button>
            <button disabled={product.stock === 0} onClick={handleBuyNow} className="btn-amber py-3.5"><Zap className="h-4 w-4 fill-current" /> Buy Now</button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase text-emerald-400">{product.brand}</span>
              {product.isAssured && <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400"><ShieldCheck className="h-3.5 w-3.5" /> VoltKart Assured</span>}
            </div>
            <h1 className="text-2xl font-extrabold text-white md:text-3xl">{product.title}</h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2 py-0.5 text-xs font-bold text-zinc-950">{product.rating?.toFixed(1)} <Star className="h-3.5 w-3.5 fill-current" /></span>
              <span className="text-xs text-zinc-400">{product.numReviews} Ratings & Reviews</span>
              <div className="ml-auto flex gap-2">
                <button onClick={() => toggleWishlist(product._id)} className={`btn-secondary py-1.5 text-xs ${isWishlisted(product._id) ? "border-pink-500/50 text-pink-400" : ""}`}><Heart className={`h-3.5 w-3.5 ${isWishlisted(product._id) ? "fill-current" : ""}`} /> Wishlist</button>
                <button onClick={() => toggleCompare(product)} className={`btn-secondary py-1.5 text-xs ${isCompared(product._id) ? "border-emerald-500 text-emerald-400" : ""}`}><Scale className="h-3.5 w-3.5" /> Compare</button>
              </div>
            </div>
          </div>

          <div className="card p-4 space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-black text-white">{formatINR(livePrice)}</span>
              {liveMrp > livePrice && <><span className="text-base text-zinc-500 line-through">{formatINR(liveMrp)}</span><span className="text-sm font-bold text-emerald-400">{Math.round(((liveMrp - livePrice) / liveMrp) * 100)}% off</span></>}
            </div>
            <p className="text-xs text-zinc-400">Inclusive of 18% GST • No-Cost EMI from {formatINR(Math.max(199, Math.round(livePrice / 6)))}/mo</p>
            <p className={`text-xs font-semibold ${product.stock > 10 ? "text-emerald-400" : product.stock > 0 ? "text-amber-400" : "text-red-400"}`}>{product.stock > 10 ? "In Stock — Ready to ship" : product.stock > 0 ? `Hurry! Only ${product.stock} left` : "Out of Stock"}</p>
          </div>

          <div className="card p-4 space-y-2 text-xs text-zinc-300">
            <h3 className="font-bold uppercase text-zinc-400">Available Offers</h3>
            <div className="flex items-start gap-2"><Tag className="mt-0.5 h-3.5 w-3.5 text-emerald-400 shrink-0" /><span><strong>VOLT10:</strong> 10% instant discount up to ₹2,000 on orders above ₹999</span></div>
            <div className="flex items-start gap-2"><Tag className="mt-0.5 h-3.5 w-3.5 text-emerald-400 shrink-0" /><span><strong>MEGA20:</strong> 20% off up to ₹5,000 on orders above ₹15,000</span></div>
          </div>

          {product.variants?.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-zinc-400">Select {product.variants[0].type || "Option"}: <span className="text-white">{selectedVariant?.label}</span></div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button key={v.label} onClick={() => setSelectedVariant(v)} className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${selectedVariant?.label === v.label ? "border-emerald-500 bg-emerald-500/15 text-emerald-300" : "border-zinc-800 bg-zinc-900 text-zinc-300"}`}>
                    {v.colorHex && <span className="h-3 w-3 rounded-full border border-zinc-600" style={{ background: v.colorHex }} />}
                    <span>{v.label}</span>{v.priceDelta > 0 && <span className="text-[10px] text-zinc-400">(+{formatINR(v.priceDelta)})</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <span className="text-xs font-bold uppercase text-zinc-400">Quantity:</span>
            <div className="flex items-center rounded-lg border border-zinc-800 bg-zinc-900">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-1.5 text-sm">-</button>
              <span className="px-3 text-sm font-bold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))} className="px-3 py-1.5 text-sm">+</button>
            </div>
          </div>

          <div className="card p-4 space-y-2">
            <form onSubmit={checkDelivery} className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-400" />
              <input type="text" maxLength={6} value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))} placeholder="Enter 6-digit pincode" className="input-field max-w-[180px] py-1.5 text-xs" />
              <button type="submit" className="btn-secondary py-1.5 text-xs">Check Delivery</button>
            </form>
            {pinResult && <div className={`text-xs ${pinResult.serviceable ? "text-emerald-400" : "text-red-400"}`}>{pinResult.serviceable ? `✓ ${pinResult.message} (Est. by ${formatDate(pinResult.deliveryDate)}) • COD Available` : pinResult.message}</div>}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-[11px] font-semibold text-zinc-200">
            <div className="card p-3"><Truck className="mx-auto mb-1 h-4 w-4 text-emerald-400" />{product.deliveryDays}-Day Delivery</div>
            <div className="card p-3"><RotateCcw className="mx-auto mb-1 h-4 w-4 text-emerald-400" />{product.returnPolicy}</div>
            <div className="card p-3"><Award className="mx-auto mb-1 h-4 w-4 text-emerald-400" />{product.warranty}</div>
          </div>

          <div className="card p-5 space-y-4">
            <h3 className="text-base font-bold text-white">Product Overview & Specs</h3>
            <p className="text-sm text-zinc-300">{product.description}</p>
            {product.specs?.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-zinc-800">
                <table className="w-full text-left text-xs"><tbody className="divide-y divide-zinc-800">{product.specs.map((s) => <tr key={s.key} className="bg-zinc-950/60"><td className="w-1/3 px-4 py-2 font-semibold text-zinc-400">{s.key}</td><td className="px-4 py-2 text-zinc-200">{s.value}</td></tr>)}</tbody></table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="card p-6 space-y-6">
        <h2 className="text-xl font-extrabold text-white">Ratings & Customer Reviews</h2>
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-baseline gap-2"><span className="text-4xl font-black text-white">{product.rating?.toFixed(1)}</span><Star className="h-6 w-6 fill-amber-400 text-amber-400" /></div>
            {[5, 4, 3, 2, 1].map((s) => {
              const cnt = ratingBreakdown?.[s] || 0;
              const pct = reviews.length ? Math.round((cnt / reviews.length) * 100) : 0;
              return <div key={s} className="flex items-center gap-2 text-xs"><span className="w-8">{s} ★</span><div className="h-2 flex-1 rounded-full bg-zinc-800"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} /></div><span className="w-6 text-right text-zinc-400">{cnt}</span></div>;
            })}
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-2.5 border-t border-zinc-800 pt-4">
              <h3 className="text-sm font-bold text-white">Write a Review</h3>
              <select value={revRating} onChange={(e) => setRevRating(Number(e.target.value))} className="input-field py-2 text-xs">{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} Stars</option>)}</select>
              <input placeholder="Headline" value={revTitle} onChange={(e) => setRevTitle(e.target.value)} className="input-field py-2 text-xs" />
              <textarea rows={3} required placeholder="Share your experience..." value={revComment} onChange={(e) => setRevComment(e.target.value)} className="input-field text-xs" />
              <button type="submit" className="btn-primary w-full py-2 text-xs">Submit Review</button>
            </form>
          </div>
          <div className="md:col-span-8 space-y-3">
            {reviews.length === 0 ? <p className="text-sm text-zinc-400">No reviews yet.</p> : reviews.map((r) => (
              <div key={r._id} className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2">
                <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="rounded bg-emerald-500 px-1.5 py-0.5 text-xs font-bold text-zinc-950">{r.rating} ★</span><span className="text-sm font-bold text-white">{r.title || "Customer Review"}</span></div><span className="text-xs text-zinc-500">{formatDate(r.createdAt)}</span></div>
                <p className="text-sm text-zinc-300">{r.comment}</p>
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-2">{r.userName}{r.verifiedPurchase && <span className="inline-flex items-center gap-1 text-emerald-400"><CheckCircle2 className="h-3 w-3" /> Certified Buyer</span>}</span>
                  <button onClick={async () => { if (!user) return showToast("Log in first", "info"); await api.post(`/products/${product._id}/reviews/${r._id}/helpful`); loadProduct(); }} className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2 py-1 text-zinc-300"><ThumbsUp className="h-3 w-3" /> Helpful ({r.helpfulVotes?.length || 0})</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Q&A */}
      <section className="card p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-white"><MessageSquare className="h-5 w-5 text-emerald-400" /> Customer Q&A</h2>
        <form onSubmit={handleAskQuestion} className="flex gap-2">
          <input value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="Ask a question about this product..." className="input-field" />
          <button type="submit" className="btn-primary shrink-0">Ask</button>
        </form>
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q._id} className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-2">
              <div className="text-sm font-bold text-white">Q: {q.question}</div>
              <div className="space-y-2 pl-4 border-l-2 border-zinc-800">
                {q.answers.map((a) => <div key={a._id} className="text-sm text-zinc-300"><span className="font-semibold text-emerald-400">A: </span>{a.answer} <span className="text-xs text-zinc-500">— {a.userName}</span></div>)}
                <div className="flex gap-2"><input value={answerDrafts[q._id] || ""} onChange={(e) => setAnswerDrafts((p) => ({ ...p, [q._id]: e.target.value }))} placeholder="Write an answer..." className="input-field py-1.5 text-xs" /><button onClick={() => handlePostAnswer(q._id)} className="btn-secondary py-1.5 text-xs">Reply</button></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {similar?.length > 0 && <section className="space-y-4"><h2 className="text-xl font-extrabold text-white">Similar Products</h2><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{similar.map((p) => <ProductCard key={p._id} product={p} />)}</div></section>}
    </div>
  );
}

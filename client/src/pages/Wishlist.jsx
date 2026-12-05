import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";
export default function Wishlist() {
  const { wishlist } = useWishlist();
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-extrabold text-white">My Wishlist ({wishlist.length})</h1>
      {wishlist.length === 0 ? <div className="card p-12 text-center"><Heart className="mx-auto mb-3 h-12 w-12 text-zinc-600" /><p className="text-lg font-bold text-white">Your wishlist is empty</p><Link to="/products" className="btn-primary mt-5">Browse Products</Link></div>
        : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{wishlist.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
    </div>
  );
}

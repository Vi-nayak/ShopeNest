import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axiosInstance from '../api/axiosInstance';
import { addItem } from '../redux/cartSlice';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axiosInstance.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        console.error('Error loading product details:', err);
        setError(err.response?.data?.message || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQuantityChange = (val) => {
    if (!product) return;
    const nextVal = Math.max(1, Math.min(val, product.stockQuantity));
    setQuantity(nextVal);
  };

  const handleAddToCart = async () => {
    if (!product) return;

    setSuccessMessage('');
    const cartPayload = {
      productId: product.id,
      productName: product.name,
      imageUrl: product.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      price: product.price,
      quantity: quantity
    };

    // Dispatch locally to Redux
    dispatch(addItem(cartPayload));

    // If authenticated, sync with the backend
    if (isAuthenticated) {
      try {
        await axiosInstance.post('/cart/add', null, {
          params: {
            productId: product.id,
            quantity: quantity
          }
        });
        setSuccessMessage(`Successfully added ${quantity} item(s) to your cart.`);
      } catch (err) {
        console.error('Failed to sync cart item with backend:', err);
        setSuccessMessage(`Added to cart locally, but failed to sync online.`);
      }
    } else {
      setSuccessMessage(`Successfully added ${quantity} item(s) to cart (Guest mode).`);
    }

    // Clear success message after 3 seconds
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="max-w-4xl w-full flex flex-col md:flex-row gap-8 animate-pulse">
          <div className="w-full md:w-1/2 aspect-square bg-slate-900 rounded-2xl"></div>
          <div className="w-full md:w-1/2 space-y-6">
            <div className="h-4 bg-slate-900 rounded w-1/4"></div>
            <div className="h-8 bg-slate-900 rounded w-3/4"></div>
            <div className="h-4 bg-slate-900 rounded w-full"></div>
            <div className="h-4 bg-slate-900 rounded w-5/6"></div>
            <div className="h-8 bg-slate-900 rounded w-1/3"></div>
            <div className="h-10 bg-slate-900 rounded w-1/2 pt-4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-xl font-bold mb-2">Error Loading Product</h2>
          <p className="text-slate-400 text-sm mb-6">{error || 'Product details are unavailable.'}</p>
          <Link
            to="/products"
            className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2.5 rounded-xl font-semibold transition"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const { name, description, price, imageUrl, categoryName, stockQuantity } = product;
  const displayImageUrl = imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background glow ornaments */}
      <div className="absolute top-20 left-20 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            to="/products"
            className="inline-flex items-center text-slate-400 hover:text-white text-sm font-semibold transition gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Catalog
          </Link>
        </div>

        {/* Product Details Section */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl p-6 md:p-10 flex flex-col md:flex-row gap-10">
          {/* Left: Product Image */}
          <div className="w-full md:w-1/2 bg-slate-950/80 border border-slate-850 rounded-2xl overflow-hidden flex items-center justify-center aspect-square shadow-inner">
            <img
              src={displayImageUrl}
              alt={name}
              className="object-cover w-full h-full hover:scale-102 transition duration-300"
            />
          </div>

          {/* Right: Product Meta & Purchase Panel */}
          <div className="w-full md:w-1/2 flex flex-col justify-between">
            <div>
              {/* Category */}
              {categoryName && (
                <span className="inline-block bg-primary-500/15 border border-primary-500/25 text-primary-400 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
                  {categoryName}
                </span>
              )}

              {/* Title */}
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {name}
              </h1>

              {/* Price & Stock info */}
              <div className="flex items-baseline gap-4 mt-4">
                <span className="text-3xl font-extrabold text-white">₹{price.toFixed(2)}</span>
                {stockQuantity > 0 ? (
                  <span className="text-emerald-400 text-xs font-semibold px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
                    In Stock ({stockQuantity} available)
                  </span>
                ) : (
                  <span className="text-red-400 text-xs font-semibold px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded-md">
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="mt-6 pt-6 border-t border-slate-800">
                <h3 className="text-slate-350 text-xs font-semibold uppercase tracking-wider mb-2">Description</h3>
                <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-line">
                  {description || 'No detailed description provided for this product. Feel free to contact support for details.'}
                </p>
              </div>
            </div>

            {/* Success Notification */}
            {successMessage && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm px-4 py-3 rounded-lg mt-6 shadow-lg animate-fade-in">
                {successMessage}
              </div>
            )}

            {/* Interaction Panel */}
            <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
              {stockQuantity > 0 ? (
                <>
                  <div className="flex items-center gap-4">
                    <label className="text-slate-400 text-sm font-semibold">Quantity</label>
                    <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                      <button
                        onClick={() => handleQuantityChange(quantity - 1)}
                        className="px-4 py-2 hover:bg-slate-850 text-slate-300 font-bold transition"
                        disabled={quantity <= 1}
                      >
                        -
                      </button>
                      <span className="px-4 py-2 text-white font-bold text-sm min-w-[40px] text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(quantity + 1)}
                        className="px-4 py-2 hover:bg-slate-850 text-slate-300 font-bold transition"
                        disabled={quantity >= stockQuantity}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-primary-500/20 transition active:translate-y-0.5 text-sm flex items-center justify-center gap-2"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Add to Cart
                  </button>
                </>
              ) : (
                <button
                  disabled
                  className="w-full bg-slate-800 text-slate-500 border border-slate-850 font-semibold py-3.5 rounded-xl cursor-not-allowed text-sm"
                >
                  Sold Out
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addItem } from '../redux/cartSlice';
import axiosInstance from '../api/axiosInstance';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const { id, name, description, price, imageUrl, categoryName, stockQuantity } = product;

  const handleCardClick = () => {
    navigate(`/products/${id}`);
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation(); // Prevent navigating to detail page

    // Dispatch locally to Redux
    const cartPayload = {
      productId: id,
      productName: name,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
      price: price,
      quantity: 1
    };
    dispatch(addItem(cartPayload));

    // If authenticated, sync with the backend
    if (isAuthenticated) {
      try {
        await axiosInstance.post('/cart/add', null, {
          params: {
            productId: id,
            quantity: 1
          }
        });
      } catch (err) {
        console.error('Failed to sync cart item with backend:', err);
      }
    }
  };

  // Safe fallback for image
  const displayImageUrl = imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3';

  return (
    <div
      onClick={handleCardClick}
      className="group cursor-pointer bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:border-slate-700 hover:-translate-y-1 transition duration-300 flex flex-col h-full"
    >
      {/* Product Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-950 flex items-center justify-center">
        <img
          src={displayImageUrl}
          alt={name}
          className="object-cover w-full h-full group-hover:scale-105 transition duration-300"
          loading="lazy"
        />
        {/* Stock Status Badge */}
        {stockQuantity === 0 ? (
          <div className="absolute top-2 left-2 bg-red-600/90 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded shadow">
            Out of Stock
          </div>
        ) : stockQuantity <= 5 ? (
          <div className="absolute top-2 left-2 bg-amber-600/90 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded shadow">
            Only {stockQuantity} Left
          </div>
        ) : null}

        {/* Category Badge */}
        {categoryName && (
          <div className="absolute top-2 right-2 bg-slate-800/80 backdrop-blur-sm text-slate-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-slate-700 shadow-sm">
            {categoryName}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-white text-base font-bold group-hover:text-primary-400 transition tracking-tight line-clamp-1">
          {name}
        </h3>
        <p className="text-slate-400 text-xs mt-1.5 line-clamp-2 leading-relaxed flex-grow">
          {description || 'No description available for this product.'}
        </p>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800">
          <div className="flex flex-col">
            <span className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold">Price</span>
            <span className="text-white text-lg font-extrabold tracking-tight">₹{price.toFixed(2)}</span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={stockQuantity === 0}
            className={`flex items-center justify-center p-2.5 rounded-lg font-semibold transition border ${
              stockQuantity === 0
                ? 'bg-slate-800/50 border-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-primary-600 border-primary-600 hover:bg-primary-500 text-white active:scale-95 shadow-md shadow-primary-600/10'
            }`}
            title="Add to Cart"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

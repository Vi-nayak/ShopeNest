package com.shopnest.service;

import com.shopnest.dto.CartResponseDto;

public interface CartService {
    CartResponseDto getCart(Long userId);
    void addToCart(Long userId, Long productId, int quantity);
    void updateCartItem(Long userId, Long productId, int quantity);
    void removeFromCart(Long userId, Long productId);
    void clearCart(Long userId);
}

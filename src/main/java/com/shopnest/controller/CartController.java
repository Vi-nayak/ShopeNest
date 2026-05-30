package com.shopnest.controller;

import com.shopnest.dto.CartResponseDto;
import com.shopnest.entity.User;
import com.shopnest.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // GET /api/cart
    @GetMapping
    public ResponseEntity<CartResponseDto> getCart(@AuthenticationPrincipal User user) {
        CartResponseDto cart = cartService.getCart(user.getId());
        return ResponseEntity.ok(cart);
    }

    // POST /api/cart/add
    @PostMapping("/add")
    public ResponseEntity<String> addToCart(
            @AuthenticationPrincipal User user,
            @RequestParam Long productId,
            @RequestParam(defaultValue = "1") int quantity) {
        cartService.addToCart(user.getId(), productId, quantity);
        return ResponseEntity.ok("Product added to cart successfully!");
    }

    // PUT /api/cart/update
    @PutMapping("/update")
    public ResponseEntity<String> updateCartItem(
            @AuthenticationPrincipal User user,
            @RequestParam Long productId,
            @RequestParam int quantity) {
        cartService.updateCartItem(user.getId(), productId, quantity);
        return ResponseEntity.ok("Cart item updated successfully!");
    }

    // DELETE /api/cart/remove/{productId}
    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<String> removeFromCart(
            @AuthenticationPrincipal User user,
            @PathVariable Long productId) {
        cartService.removeFromCart(user.getId(), productId);
        return ResponseEntity.ok("Product removed from cart successfully!");
    }

    // DELETE /api/cart/clear
    @DeleteMapping("/clear")
    public ResponseEntity<String> clearCart(@AuthenticationPrincipal User user) {
        cartService.clearCart(user.getId());
        return ResponseEntity.ok("Cart cleared successfully!");
    }
}

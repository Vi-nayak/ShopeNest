package com.shopnest.controller;

import com.shopnest.dto.OrderDto;
import com.shopnest.dto.PlaceOrderRequest;
import com.shopnest.entity.OrderStatus;
import com.shopnest.entity.User;
import com.shopnest.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // POST /api/orders/place
    @PostMapping("/api/orders/place")
    public ResponseEntity<OrderDto> placeOrder(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody PlaceOrderRequest request) {
        OrderDto orderDto = orderService.placeOrder(user.getId(), request);
        return new ResponseEntity<>(orderDto, HttpStatus.CREATED);
    }

    // GET /api/orders/my-orders
    @GetMapping("/api/orders/my-orders")
    public ResponseEntity<List<OrderDto>> getMyOrders(@AuthenticationPrincipal User user) {
        List<OrderDto> orders = orderService.getMyOrders(user.getId());
        return ResponseEntity.ok(orders);
    }

    // GET /api/orders/{id}
    @GetMapping("/api/orders/{id}")
    public ResponseEntity<OrderDto> getOrderById(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        OrderDto orderDto = orderService.getOrderById(id, user.getId());
        return ResponseEntity.ok(orderDto);
    }

    // GET /api/admin/orders (ADMIN only, paginated)
    @GetMapping("/api/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<OrderDto>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<OrderDto> orders = orderService.getAllOrders(pageable);
        return ResponseEntity.ok(orders);
    }

    // PUT /api/admin/orders/{id}/status (ADMIN only)
    @PutMapping("/api/admin/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @RequestParam OrderStatus status) {
        OrderDto orderDto = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(orderDto);
    }
}

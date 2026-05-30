package com.shopnest.service;

import com.shopnest.dto.OrderDto;
import com.shopnest.dto.PlaceOrderRequest;
import com.shopnest.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {
    OrderDto placeOrder(Long userId, PlaceOrderRequest placeOrderRequest);
    List<OrderDto> getMyOrders(Long userId);
    OrderDto getOrderById(Long id, Long userId);
    Page<OrderDto> getAllOrders(Pageable pageable);
    OrderDto updateOrderStatus(Long orderId, OrderStatus status);
}

package com.shopnest.service;

import com.shopnest.dto.OrderDto;
import com.shopnest.dto.PlaceOrderRequest;
import com.shopnest.entity.*;
import com.shopnest.exception.ApiException;
import com.shopnest.repository.CartItemRepository;
import com.shopnest.repository.OrderRepository;
import com.shopnest.repository.ProductRepository;
import com.shopnest.repository.UserRepository;
import com.shopnest.service.impl.OrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private EmailService emailService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private OrderServiceImpl orderService;

    private User mockUser;
    private PlaceOrderRequest placeOrderRequest;
    private Product mockProduct;
    private CartItem mockCartItem;
    private Order mockOrder;
    private OrderDto mockOrderDto;

    @BeforeEach
    void setUp() {
        mockUser = User.builder()
                .id(1L)
                .name("John Doe")
                .email("john@example.com")
                .build();

        placeOrderRequest = new PlaceOrderRequest();
        placeOrderRequest.setShippingAddress("123 Street, City");

        mockProduct = Product.builder()
                .id(100L)
                .name("Smartphone")
                .price(BigDecimal.valueOf(500.00))
                .stockQuantity(10)
                .build();

        mockCartItem = CartItem.builder()
                .id(200L)
                .user(mockUser)
                .product(mockProduct)
                .quantity(2)
                .build();

        mockOrder = Order.builder()
                .id(500L)
                .user(mockUser)
                .totalAmount(BigDecimal.valueOf(1000.00))
                .status(OrderStatus.PENDING)
                .shippingAddress("123 Street, City")
                .build();

        mockOrderDto = OrderDto.builder()
                .id(500L)
                .userId(1L)
                .userEmail("john@example.com")
                .totalAmount(BigDecimal.valueOf(1000.00))
                .status("PENDING")
                .shippingAddress("123 Street, City")
                .build();
    }

    @Test
    void placeOrder_Success_CreatesOrderAndClearsCart() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(cartItemRepository.findByUserId(1L)).thenReturn(List.of(mockCartItem));
        when(orderRepository.save(any(Order.class))).thenReturn(mockOrder);
        when(productRepository.save(any(Product.class))).thenReturn(mockProduct);
        doNothing().when(cartItemRepository).deleteByUserId(1L);
        doNothing().when(emailService).sendOrderConfirmationEmail(any(Order.class));
        when(modelMapper.map(any(Order.class), eq(OrderDto.class))).thenReturn(mockOrderDto);

        // Act
        OrderDto result = orderService.placeOrder(1L, placeOrderRequest);

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(500L);
        assertThat(result.getTotalAmount()).isEqualTo(BigDecimal.valueOf(1000.00));
        
        // Verify stock deduction
        assertThat(mockProduct.getStockQuantity()).isEqualTo(8); // 10 - 2

        verify(orderRepository, atLeastOnce()).save(any(Order.class));
        verify(productRepository, times(1)).save(mockProduct);
        verify(cartItemRepository, times(1)).deleteByUserId(1L);
        verify(emailService, times(1)).sendOrderConfirmationEmail(any(Order.class));
    }

    @Test
    void placeOrder_EmptyCart_ThrowsApiException() {
        // Arrange
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(cartItemRepository.findByUserId(1L)).thenReturn(Collections.emptyList());

        // Act & Assert
        assertThatThrownBy(() -> orderService.placeOrder(1L, placeOrderRequest))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Cannot place order with an empty cart")
                .satisfies(ex -> {
                    ApiException apiException = (ApiException) ex;
                    assertThat(apiException.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);
                });

        verify(orderRepository, never()).save(any(Order.class));
        verify(cartItemRepository, never()).deleteByUserId(anyLong());
    }
}

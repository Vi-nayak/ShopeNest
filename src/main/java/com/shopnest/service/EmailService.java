package com.shopnest.service;

import com.shopnest.entity.Order;

public interface EmailService {
    void sendOrderConfirmationEmail(Order order);
}

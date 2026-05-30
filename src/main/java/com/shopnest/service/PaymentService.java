package com.shopnest.service;

import com.shopnest.dto.RazorpayOrderResponse;

public interface PaymentService {
    RazorpayOrderResponse createRazorpayOrder(Long shopnestOrderId);
    boolean verifyPayment(String razorpayOrderId, String razorpayPaymentId, String signature);
}

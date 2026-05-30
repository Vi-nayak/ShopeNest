package com.shopnest.controller;

import com.shopnest.dto.RazorpayOrderResponse;
import com.shopnest.service.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // POST /api/payments/create-order
    @PostMapping("/create-order")
    public ResponseEntity<RazorpayOrderResponse> createRazorpayOrder(@RequestParam Long shopnestOrderId) {
        RazorpayOrderResponse response = paymentService.createRazorpayOrder(shopnestOrderId);
        return ResponseEntity.ok(response);
    }

    // POST /api/payments/verify
    @PostMapping("/verify")
    public ResponseEntity<String> verifyPayment(
            @RequestParam String razorpayOrderId,
            @RequestParam String razorpayPaymentId,
            @RequestParam String signature) {
        boolean isValid = paymentService.verifyPayment(razorpayOrderId, razorpayPaymentId, signature);
        if (isValid) {
            return ResponseEntity.ok("Payment verified successfully!");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Payment verification failed!");
        }
    }
}

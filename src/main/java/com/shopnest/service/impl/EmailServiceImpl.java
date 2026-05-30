package com.shopnest.service.impl;

import com.shopnest.entity.Order;
import com.shopnest.entity.OrderItem;
import com.shopnest.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

    private final JavaMailSender mailSender;

    public EmailServiceImpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendOrderConfirmationEmail(Order order) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setTo(order.getUser().getEmail());
            helper.setSubject("ShopNest - Order Confirmation #" + order.getId());

            String htmlBody = buildOrderConfirmationHtml(order);
            helper.setText(htmlBody, true);

            mailSender.send(mimeMessage);
            logger.info("Order confirmation email sent successfully for Order ID: {}", order.getId());
        } catch (MessagingException e) {
            logger.error("Failed to send order confirmation email for Order ID: {}", order.getId(), e);
        }
    }

    private String buildOrderConfirmationHtml(Order order) {
        StringBuilder itemsHtml = new StringBuilder();
        for (OrderItem item : order.getOrderItems()) {
            BigDecimal subtotal = item.getPriceAtPurchase().multiply(BigDecimal.valueOf(item.getQuantity()));
            itemsHtml.append("<tr>")
                    .append("<td style='padding: 8px; border: 1px solid #ddd;'>").append(item.getProduct().getName()).append("</td>")
                    .append("<td style='padding: 8px; border: 1px solid #ddd; text-align: center;'>").append(item.getQuantity()).append("</td>")
                    .append("<td style='padding: 8px; border: 1px solid #ddd; text-align: right;'>$").append(item.getPriceAtPurchase()).append("</td>")
                    .append("<td style='padding: 8px; border: 1px solid #ddd; text-align: right;'>$").append(subtotal).append("</td>")
                    .append("</tr>");
        }

        return "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;'>"
                + "<h2 style='color: #4CAF50; text-align: center;'>Order Confirmed!</h2>"
                + "<p>Dear " + order.getUser().getName() + ",</p>"
                + "<p>Thank you for shopping at ShopNest. Your order has been successfully placed. Below are your order details:</p>"
                + "<p><strong>Order ID:</strong> " + order.getId() + "<br/>"
                + "<strong>Order Date:</strong> " + order.getCreatedAt() + "<br/>"
                + "<strong>Status:</strong> " + order.getStatus() + "</p>"
                + "<h3>Order Summary</h3>"
                + "<table style='width: 100%; border-collapse: collapse;'>"
                + "<thead>"
                + "<tr style='background-color: #f2f2f2;'>"
                + "<th style='padding: 8px; border: 1px solid #ddd; text-align: left;'>Product</th>"
                + "<th style='padding: 8px; border: 1px solid #ddd; text-align: center;'>Quantity</th>"
                + "<th style='padding: 8px; border: 1px solid #ddd; text-align: right;'>Unit Price</th>"
                + "<th style='padding: 8px; border: 1px solid #ddd; text-align: right;'>Total</th>"
                + "</tr>"
                + "</thead>"
                + "<tbody>"
                + itemsHtml.toString()
                + "</tbody>"
                + "<tfoot>"
                + "<tr>"
                + "<td colspan='3' style='padding: 8px; text-align: right; font-weight: bold;'>Grand Total:</td>"
                + "<td style='padding: 8px; text-align: right; font-weight: bold; color: #4CAF50;'>$" + order.getTotalAmount() + "</td>"
                + "</tr>"
                + "</tfoot>"
                + "</table>"
                + "<h3>Shipping Address</h3>"
                + "<p style='padding: 10px; background-color: #f9f9f9; border-left: 4px solid #4CAF50;'>" + order.getShippingAddress() + "</p>"
                + "<p style='text-align: center; color: #888; font-size: 12px; margin-top: 30px;'>&copy; 2026 ShopNest E-Commerce. All rights reserved.</p>"
                + "</div>";
    }
}

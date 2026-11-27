package com.inventory.inventorymanagement.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class DiscountCalculator {

    private DiscountCalculator() {
    }

    public static BigDecimal[] calculate(BigDecimal subtotal, BigDecimal discountPercentage, BigDecimal discountAmount) {
        if (discountPercentage != null && discountAmount != null) {
            throw new IllegalArgumentException(
                    "Cannot provide both discount percentage and discount amount. Please provide only one.");
        }

        BigDecimal pct = BigDecimal.ZERO;
        BigDecimal amt = BigDecimal.ZERO;

        if (discountPercentage != null) {
            pct = discountPercentage;
            if (pct.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Discount percentage cannot be negative");
            }
            if (pct.compareTo(BigDecimal.valueOf(100)) > 0) {
                throw new IllegalArgumentException("Discount percentage cannot exceed 100%");
            }
            amt = subtotal.multiply(pct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        } else if (discountAmount != null) {
            amt = discountAmount;
            if (amt.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Discount amount cannot be negative");
            }
            if (amt.compareTo(subtotal) > 0) {
                throw new IllegalArgumentException("Discount amount cannot exceed subtotal");
            }
            pct = subtotal.compareTo(BigDecimal.ZERO) > 0
                    ? amt.multiply(BigDecimal.valueOf(100)).divide(subtotal, 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
        }

        return new BigDecimal[]{pct.setScale(2, RoundingMode.HALF_UP), amt.setScale(2, RoundingMode.HALF_UP)};
    }
}

package com.inventory.inventorymanagement.repository;

import com.inventory.inventorymanagement.entity.PaymentMethod;
import com.inventory.inventorymanagement.entity.Sale;
import com.inventory.inventorymanagement.entity.SaleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    Optional<Sale> findBySaleNumber(String saleNumber);

    boolean existsBySaleNumber(String saleNumber);

    // Type nullable text/date parameters explicitly: PostgreSQL cannot reliably infer
    // them from IS NULL or CONCAT when Hibernate binds an absent filter.
    @Query("SELECT DISTINCT s FROM Sale s " +
           "LEFT JOIN FETCH s.items i " +
           "LEFT JOIN FETCH i.product prod " +
           "LEFT JOIN FETCH s.payment p " +
           "WHERE (CAST(:saleNumber AS string) IS NULL OR LOWER(s.saleNumber) LIKE LOWER(CONCAT('%', CAST(:saleNumber AS string), '%'))) " +
           "  AND (:status IS NULL OR s.status = :status) " +
           "  AND (CAST(:startDate AS date) IS NULL OR s.saleDate >= :startDate) " +
           "  AND (CAST(:endDate AS date) IS NULL OR s.saleDate <= :endDate) " +
           "  AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod) " +
           "  AND (CAST(:search AS string) IS NULL OR (" +
           "       LOWER(prod.name) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) OR " +
           "       LOWER(prod.sku) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')) OR " +
           "       (prod.barcode IS NOT NULL AND LOWER(prod.barcode) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))" +
           "  )) " +
           "ORDER BY s.saleDate DESC, s.id DESC")
    List<Sale> findWithFilters(@Param("saleNumber") String saleNumber,
                               @Param("status") SaleStatus status,
                               @Param("startDate") LocalDate startDate,
                               @Param("endDate") LocalDate endDate,
                               @Param("paymentMethod") PaymentMethod paymentMethod,
                               @Param("search") String search);

    @Query("SELECT COUNT(s), COALESCE(SUM(s.grandTotal), 0) " +
           "FROM Sale s " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED " +
           "  AND s.saleDate = :date")
    List<Object[]> getDailySalesMetrics(@Param("date") LocalDate date);

    @Query("SELECT s.saleDate, COUNT(s), COALESCE(SUM(s.grandTotal), 0) " +
           "FROM Sale s " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED " +
           "  AND s.saleDate BETWEEN :startDate AND :endDate " +
           "GROUP BY s.saleDate " +
           "ORDER BY s.saleDate ASC")
    List<Object[]> getDateRangeSalesBreakdown(@Param("startDate") LocalDate startDate,
                                             @Param("endDate") LocalDate endDate);

    @Query("SELECT p.paymentMethod, COUNT(s), COALESCE(SUM(p.amount), 0) " +
           "FROM Sale s " +
           "JOIN s.payment p " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED " +
           "  AND s.saleDate BETWEEN :startDate AND :endDate " +
           "  AND p.paymentMethod IS NOT NULL " +
           "GROUP BY p.paymentMethod " +
           "ORDER BY SUM(p.amount) DESC")
    List<Object[]> getSalesByPaymentMethod(@Param("startDate") LocalDate startDate,
                                          @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(s) " +
           "FROM Sale s " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.CANCELLED " +
           "  AND s.saleDate = :date")
    Long countCancelledSalesByDate(@Param("date") LocalDate date);

    @Query("SELECT DISTINCT s FROM Sale s " +
           "LEFT JOIN FETCH s.items i " +
           "LEFT JOIN FETCH i.product prod " +
           "LEFT JOIN FETCH s.payment p " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.CANCELLED " +
           "  AND (CAST(:startDate AS date) IS NULL OR s.saleDate >= :startDate) " +
           "  AND (CAST(:endDate AS date) IS NULL OR s.saleDate <= :endDate) " +
           "ORDER BY s.saleDate DESC, s.id DESC")
    List<Sale> findCancelledSales(@Param("startDate") LocalDate startDate,
                                  @Param("endDate") LocalDate endDate);

    @Query("SELECT DISTINCT s FROM Sale s " +
           "LEFT JOIN FETCH s.customer c " +
           "LEFT JOIN FETCH s.payment p " +
           "WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED " +
           "  AND s.customer IS NOT NULL " +
           "  AND (:onlyPending IS FALSE OR s.dueAmount > 0) " +
           "  AND (CAST(:query AS string) IS NULL OR (" +
           "       LOWER(s.saleNumber) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR " +
           "       LOWER(c.name) LIKE LOWER(CONCAT('%', CAST(:query AS string), '%')) OR " +
           "       c.phone LIKE CONCAT('%', CAST(:query AS string), '%')" +
           "  )) " +
           "ORDER BY s.saleDate DESC, s.id DESC")
    List<Sale> findDueSales(@Param("query") String query, @Param("onlyPending") Boolean onlyPending);

    @Query("SELECT s FROM Sale s " +
           "LEFT JOIN FETCH s.payment p " +
           "WHERE s.customer.id = :customerId " +
           "ORDER BY s.saleDate DESC, s.id DESC")
    List<Sale> findByCustomerId(@Param("customerId") Long customerId);

    @Query("SELECT COUNT(s), COALESCE(SUM(s.grandTotal), 0), COALESCE(SUM(s.paidAmount), 0), COALESCE(SUM(s.dueAmount), 0) " +
           "FROM Sale s WHERE s.customer.id = :customerId AND s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED")
    List<Object[]> getCustomerSalesStats(@Param("customerId") Long customerId);

    @Query("SELECT s.customer.id, COUNT(s), COALESCE(SUM(s.grandTotal), 0), COALESCE(SUM(s.paidAmount), 0), COALESCE(SUM(s.dueAmount), 0) " +
           "FROM Sale s WHERE s.customer.id IN :customerIds AND s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED " +
           "GROUP BY s.customer.id")
    List<Object[]> getCustomerSalesStatsByCustomerIds(@Param("customerIds") List<Long> customerIds);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Sale s WHERE s.id = :id")
    Optional<Sale> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT COALESCE(SUM(s.dueAmount), 0) FROM Sale s WHERE s.status = com.inventory.inventorymanagement.entity.SaleStatus.COMPLETED")
    BigDecimal getTotalOutstandingDue();
}

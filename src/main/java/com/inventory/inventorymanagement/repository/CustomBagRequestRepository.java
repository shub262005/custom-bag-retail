package com.inventory.inventorymanagement.repository;

import com.inventory.inventorymanagement.entity.CustomBagRequest;
import com.inventory.inventorymanagement.entity.CustomBagRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CustomBagRequestRepository extends JpaRepository<CustomBagRequest, Long> {
    List<CustomBagRequest> findAllByCustomerIdOrderByCreatedAtDescIdDesc(Long customerId);
    Optional<CustomBagRequest> findByIdAndCustomerId(Long id, Long customerId);

    @Query("SELECT r FROM CustomBagRequest r " +
           "JOIN FETCH r.customer c " +
           "WHERE (:status IS NULL OR r.status = :status) " +
           "  AND (CAST(:requestNumber AS string) IS NULL OR LOWER(r.requestNumber) LIKE LOWER(CONCAT('%', CAST(:requestNumber AS string), '%'))) " +
           "  AND (CAST(:customer AS string) IS NULL OR (" +
           "       LOWER(c.name) LIKE LOWER(CONCAT('%', CAST(:customer AS string), '%')) OR " +
           "       LOWER(c.email) LIKE LOWER(CONCAT('%', CAST(:customer AS string), '%'))" +
           "  )) " +
           "ORDER BY r.createdAt DESC, r.id DESC")
    List<CustomBagRequest> findAdminRequestsWithFilters(
            @Param("status") CustomBagRequestStatus status,
            @Param("requestNumber") String requestNumber,
            @Param("customer") String customer);
}

package com.inventory.inventorymanagement.service;

import com.inventory.inventorymanagement.dto.CustomerRepaymentRequest;
import com.inventory.inventorymanagement.dto.CustomerRepaymentResponse;
import com.inventory.inventorymanagement.dto.CustomerRequest;
import com.inventory.inventorymanagement.dto.CustomerResponse;
import com.inventory.inventorymanagement.entity.*;
import com.inventory.inventorymanagement.repository.CustomerRepaymentRepository;
import com.inventory.inventorymanagement.repository.CustomerRepository;
import com.inventory.inventorymanagement.repository.SaleRepository;
import com.inventory.inventorymanagement.security.CurrentUserService;
import com.inventory.inventorymanagement.service.impl.CustomerServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private CustomerRepaymentRepository repaymentRepository;

    @Mock
    private SaleRepository saleRepository;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private CustomerServiceImpl customerService;

    private Customer sampleCustomer;

    @BeforeEach
    void setUp() {
        lenient().when(currentUserService.getActorIdentifier()).thenReturn("cashier@roopam.local");
        sampleCustomer = new Customer(1L, "Rahul Sharma", "9876543210", "rahul@example.com", "Pune", CustomerStatus.ACTIVE);
    }

    @Test
    void createCustomer_Success() {
        CustomerRequest req = new CustomerRequest("Rahul Sharma", "9876543210", "rahul@example.com", "Pune", CustomerStatus.ACTIVE);
        when(customerRepository.existsByPhone("9876543210")).thenReturn(false);
        when(customerRepository.save(any(Customer.class))).thenReturn(sampleCustomer);

        CustomerResponse response = customerService.createCustomer(req);

        assertNotNull(response);
        assertEquals("Rahul Sharma", response.getName());
        assertEquals("9876543210", response.getPhone());
        verify(customerRepository, times(1)).save(any(Customer.class));
    }

    @Test
    void createCustomer_DuplicatePhone_ThrowsException() {
        CustomerRequest req = new CustomerRequest("Rahul Sharma", "9876543210", null, null, null);
        when(customerRepository.existsByPhone("9876543210")).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> customerService.createCustomer(req));
    }

    @Test
    void recordRepayment_SpecificSale_UpdatesSaleDueAndPaid() {
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setSaleNumber("SAL-2026-000001");
        sale.setGrandTotal(new BigDecimal("2000.00"));
        sale.setPaidAmount(new BigDecimal("500.00"));
        sale.setDueAmount(new BigDecimal("1500.00"));
        sale.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        sale.setCustomer(sampleCustomer);

        when(saleRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(sale));

        CustomerRepayment repayment = new CustomerRepayment(sampleCustomer, sale, new BigDecimal("1000.00"),
                PaymentMethod.UPI, LocalDate.now(), "Part payment", "cashier@roopam.local");
        repayment.setId(100L);
        when(repaymentRepository.save(any(CustomerRepayment.class))).thenReturn(repayment);

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, 10L, new BigDecimal("1000.00"),
                PaymentMethod.UPI, LocalDate.now(), "Part payment");

        CustomerRepaymentResponse resp = customerService.recordRepayment(req);

        assertNotNull(resp);
        assertEquals(new BigDecimal("1000.00"), resp.getAmount());
        assertEquals(new BigDecimal("1500.00"), sale.getPaidAmount());
        assertEquals(new BigDecimal("500.00"), sale.getDueAmount());
        assertEquals(PaymentStatus.PARTIALLY_PAID, sale.getPaymentStatus());
        verify(saleRepository, times(1)).save(sale);
    }

    @Test
    void recordRepayment_FullRepayment_SetsSaleStatusToPaid() {
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setGrandTotal(new BigDecimal("1000.00"));
        sale.setPaidAmount(BigDecimal.ZERO);
        sale.setDueAmount(new BigDecimal("1000.00"));
        sale.setPaymentStatus(PaymentStatus.UNPAID);
        sale.setCustomer(sampleCustomer);

        when(saleRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(sale));

        CustomerRepayment repayment = new CustomerRepayment(sampleCustomer, sale, new BigDecimal("1000.00"),
                PaymentMethod.CASH, LocalDate.now(), null, "cashier@roopam.local");
        repayment.setId(101L);
        when(repaymentRepository.save(any(CustomerRepayment.class))).thenReturn(repayment);

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, 10L, new BigDecimal("1000.00"),
                PaymentMethod.CASH, LocalDate.now(), null);

        CustomerRepaymentResponse resp = customerService.recordRepayment(req);

        assertNotNull(resp);
        assertEquals(new BigDecimal("1000.00"), sale.getPaidAmount());
        assertEquals(BigDecimal.ZERO, sale.getDueAmount());
        assertEquals(PaymentStatus.PAID, sale.getPaymentStatus());
    }

    @Test
    void recordRepayment_ExceedsDue_ThrowsException() {
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setDueAmount(new BigDecimal("500.00"));
        sale.setCustomer(sampleCustomer);
        when(saleRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(sale));

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, 10L, new BigDecimal("600.00"),
                PaymentMethod.CASH, LocalDate.now(), null);

        assertThrows(IllegalArgumentException.class, () -> customerService.recordRepayment(req));
    }

    @Test
    void recordRepayment_CancelledSale_ThrowsException() {
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setStatus(SaleStatus.CANCELLED);
        sale.setDueAmount(new BigDecimal("500.00"));
        sale.setCustomer(sampleCustomer);
        when(saleRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(sale));

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, 10L, new BigDecimal("100.00"),
                PaymentMethod.CASH, LocalDate.now(), null);

        assertThrows(IllegalArgumentException.class, () -> customerService.recordRepayment(req));
    }

    @Test
    void recordRepayment_CustomerMismatch_ThrowsException() {
        Customer otherCustomer = new Customer(2L, "Other User", "9999999999", null, null, CustomerStatus.ACTIVE);
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setSaleNumber("SAL-2026-000010");
        sale.setStatus(SaleStatus.COMPLETED);
        sale.setDueAmount(new BigDecimal("500.00"));
        sale.setCustomer(otherCustomer);
        when(saleRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(sale));

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, 10L, new BigDecimal("100.00"),
                PaymentMethod.CASH, LocalDate.now(), null);

        assertThrows(IllegalArgumentException.class, () -> customerService.recordRepayment(req));
    }

    @Test
    void recordRepayment_FifoExceedsTotalDue_ThrowsException() {
        Sale sale = new Sale();
        sale.setId(10L);
        sale.setStatus(SaleStatus.COMPLETED);
        sale.setSaleDate(LocalDate.now());
        sale.setDueAmount(new BigDecimal("300.00"));
        sale.setCustomer(sampleCustomer);

        when(customerRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(sampleCustomer));
        when(saleRepository.findByCustomerId(1L)).thenReturn(List.of(sale));

        CustomerRepaymentRequest req = new CustomerRepaymentRequest(1L, null, new BigDecimal("500.00"),
                PaymentMethod.CASH, LocalDate.now(), null);

        assertThrows(IllegalArgumentException.class, () -> customerService.recordRepayment(req));
        verify(repaymentRepository, never()).save(any());
    }

    @Test
    void getOrCreateCustomer_ExistingPhone_DoesNotOverwriteName() {
        when(customerRepository.findByPhone("9876543210")).thenReturn(Optional.of(sampleCustomer));

        Customer result = customerService.getOrCreateCustomer(null, "Typo Name", "9876543210", null, null);

        assertEquals("Rahul Sharma", result.getName());
        verify(customerRepository, never()).save(any());
    }

    @Test
    void getCustomers_UsesBatchStatsQueries() {
        Customer secondCustomer = new Customer(2L, "Anita Verma", "9123456780", null, null, CustomerStatus.ACTIVE);
        when(customerRepository.findWithFilters(null, null)).thenReturn(List.of(sampleCustomer, secondCustomer));
        when(saleRepository.getCustomerSalesStatsByCustomerIds(List.of(1L, 2L))).thenReturn(List.<Object[]>of(
                new Object[]{1L, 3L, new BigDecimal("5000.00"), new BigDecimal("3500.00"), new BigDecimal("1500.00")}
        ));
        when(repaymentRepository.getTotalRepaidByCustomerIds(List.of(1L, 2L))).thenReturn(List.<Object[]>of(
                new Object[]{1L, new BigDecimal("1000.00")}
        ));

        List<CustomerResponse> result = customerService.getCustomers(null, null);

        assertEquals(2, result.size());
        assertEquals(3L, result.get(0).getTotalPurchasesCount());
        assertEquals(new BigDecimal("1500.00"), result.get(0).getTotalDueAmount());
        assertEquals(new BigDecimal("1000.00"), result.get(0).getTotalRepaidAmount());
        assertEquals(0L, result.get(1).getTotalPurchasesCount());
        verify(saleRepository, times(1)).getCustomerSalesStatsByCustomerIds(List.of(1L, 2L));
        verify(repaymentRepository, times(1)).getTotalRepaidByCustomerIds(List.of(1L, 2L));
        verify(saleRepository, never()).getCustomerSalesStats(anyLong());
    }
}


package com.eraasoft.revision.model.dto;

import com.eraasoft.revision.model.PaymentMethod;
import com.eraasoft.revision.model.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class PaymentDTO {

    private Long id;
    private Long orderId;
    private PaymentMethod method;
    private PaymentStatus status;
    private String providerRef;
    private BigDecimal amount;
    private LocalDateTime createdAt;
}

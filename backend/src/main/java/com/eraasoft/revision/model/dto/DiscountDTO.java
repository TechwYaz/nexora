package com.eraasoft.revision.model.dto;

import com.eraasoft.revision.model.DiscountType;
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
public class DiscountDTO {

    private Long id;
    private Long productId;
    private DiscountType type;
    private BigDecimal value;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
    private Boolean isActive;
    private LocalDateTime createdAt;
}

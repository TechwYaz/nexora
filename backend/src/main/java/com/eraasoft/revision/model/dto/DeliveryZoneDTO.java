package com.eraasoft.revision.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DeliveryZoneDTO {

    private Long id;
    private String name;
    private String countries;
    private String regions;
    private String deliveryTime;
    private BigDecimal rate;
    private Boolean isActive;
    private Long companyId;
}

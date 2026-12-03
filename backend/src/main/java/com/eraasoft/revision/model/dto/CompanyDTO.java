package com.eraasoft.revision.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CompanyDTO {

    private Long id;
    private Long ownerId;
    private String name;
    private String legalName;
    private String taxId;
    private String contactEmail;
    private String phone;
    private String address;
    private String logoUrl;
    private LocalDateTime createdAt;
    private List<DeliveryZoneDTO> deliveryZones;
}

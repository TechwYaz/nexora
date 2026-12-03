package com.eraasoft.revision.model.dto;

import com.eraasoft.revision.model.Vertical;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductDTO {

    private Long id;
    private Long companyId;
    private Vertical vertical;
    private String name;
    private String slug;
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer stock;
    private String badge;
    private Long categoryId;
    private Long brandId;
    private BigDecimal ratingAvg;
    private Integer reviewCount;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<ProductImageDTO> images;
    private List<ProductColorDTO> colors;
    private List<ProductSpecDTO> specs;
    private List<ProductFeatureDTO> features;
    private List<PriceTierDTO> priceTiers;
    private List<DiscountDTO> discounts;
}

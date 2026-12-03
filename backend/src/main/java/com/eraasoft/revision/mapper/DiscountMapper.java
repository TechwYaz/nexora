package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Discount;
import com.eraasoft.revision.model.dto.DiscountDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DiscountMapper {
    DiscountMapper DISCOUNT_MAPPER = Mappers.getMapper(DiscountMapper.class);

    @Mapping(source = "productId", target = "product.id")
    Discount toDiscount(DiscountDTO discountDTO);

    @Mapping(source = "product.id", target = "productId")
    DiscountDTO toDiscountDTO(Discount discount);

    List<Discount> toDiscountList(List<DiscountDTO> discountDTOS);

    List<DiscountDTO> toDiscountDTOList(List<Discount> discounts);
}

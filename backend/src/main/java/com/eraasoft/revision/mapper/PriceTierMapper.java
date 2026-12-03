package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.PriceTier;
import com.eraasoft.revision.model.dto.PriceTierDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PriceTierMapper {
    PriceTierMapper PRICE_TIER_MAPPER = Mappers.getMapper(PriceTierMapper.class);

    @Mapping(source = "productId", target = "product.id")
    PriceTier toPriceTier(PriceTierDTO priceTierDTO);

    @Mapping(source = "product.id", target = "productId")
    PriceTierDTO toPriceTierDTO(PriceTier priceTier);

    List<PriceTier> toPriceTierList(List<PriceTierDTO> priceTierDTOS);

    List<PriceTierDTO> toPriceTierDTOList(List<PriceTier> priceTiers);
}

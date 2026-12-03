package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.ProductSpec;
import com.eraasoft.revision.model.dto.ProductSpecDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductSpecMapper {
    ProductSpecMapper PRODUCT_SPEC_MAPPER = Mappers.getMapper(ProductSpecMapper.class);

    @Mapping(source = "productId", target = "product.id")
    ProductSpec toProductSpec(ProductSpecDTO productSpecDTO);

    @Mapping(source = "product.id", target = "productId")
    ProductSpecDTO toProductSpecDTO(ProductSpec productSpec);

    List<ProductSpec> toProductSpecList(List<ProductSpecDTO> productSpecDTOS);

    List<ProductSpecDTO> toProductSpecDTOList(List<ProductSpec> productSpecs);
}

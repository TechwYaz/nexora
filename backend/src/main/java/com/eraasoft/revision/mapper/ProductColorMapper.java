package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.ProductColor;
import com.eraasoft.revision.model.dto.ProductColorDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductColorMapper {
    ProductColorMapper PRODUCT_COLOR_MAPPER = Mappers.getMapper(ProductColorMapper.class);

    @Mapping(source = "productId", target = "product.id")
    ProductColor toProductColor(ProductColorDTO productColorDTO);

    @Mapping(source = "product.id", target = "productId")
    ProductColorDTO toProductColorDTO(ProductColor productColor);

    List<ProductColor> toProductColorList(List<ProductColorDTO> productColorDTOS);

    List<ProductColorDTO> toProductColorDTOList(List<ProductColor> productColors);
}

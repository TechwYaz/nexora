package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.ProductImage;
import com.eraasoft.revision.model.dto.ProductImageDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductImageMapper {
    ProductImageMapper PRODUCT_IMAGE_MAPPER = Mappers.getMapper(ProductImageMapper.class);

    @Mapping(source = "productId", target = "product.id")
    ProductImage toProductImage(ProductImageDTO productImageDTO);

    @Mapping(source = "product.id", target = "productId")
    ProductImageDTO toProductImageDTO(ProductImage productImage);

    List<ProductImage> toProductImageList(List<ProductImageDTO> productImageDTOS);

    List<ProductImageDTO> toProductImageDTOList(List<ProductImage> productImages);
}

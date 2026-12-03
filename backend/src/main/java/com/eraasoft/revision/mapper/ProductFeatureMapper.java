package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.ProductFeature;
import com.eraasoft.revision.model.dto.ProductFeatureDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductFeatureMapper {
    ProductFeatureMapper PRODUCT_FEATURE_MAPPER = Mappers.getMapper(ProductFeatureMapper.class);

    @Mapping(source = "productId", target = "product.id")
    ProductFeature toProductFeature(ProductFeatureDTO productFeatureDTO);

    @Mapping(source = "product.id", target = "productId")
    ProductFeatureDTO toProductFeatureDTO(ProductFeature productFeature);

    List<ProductFeature> toProductFeatureList(List<ProductFeatureDTO> productFeatureDTOS);

    List<ProductFeatureDTO> toProductFeatureDTOList(List<ProductFeature> productFeatures);
}

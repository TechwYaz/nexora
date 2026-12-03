package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Product;
import com.eraasoft.revision.model.dto.ProductDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {
        ProductImageMapper.class,
        ProductColorMapper.class,
        ProductSpecMapper.class,
        ProductFeatureMapper.class,
        PriceTierMapper.class,
        DiscountMapper.class
})
public interface ProductMapper {
    ProductMapper PRODUCT_MAPPER = Mappers.getMapper(ProductMapper.class);

    @Mapping(source = "companyId", target = "company.id")
    @Mapping(source = "categoryId", target = "category.id")
    @Mapping(source = "brandId", target = "brand.id")
    @Mapping(target = "reviews", ignore = true)
    @Mapping(target = "cartItems", ignore = true)
    @Mapping(target = "orderItems", ignore = true)
    Product toProduct(ProductDTO productDTO);

    @Mapping(source = "company.id", target = "companyId")
    @Mapping(source = "category.id", target = "categoryId")
    @Mapping(source = "brand.id", target = "brandId")
    ProductDTO toProductDTO(Product product);

    List<Product> toProductList(List<ProductDTO> productDTOS);

    List<ProductDTO> toProductDTOList(List<Product> products);
}

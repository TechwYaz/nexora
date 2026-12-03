package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Brand;
import com.eraasoft.revision.model.dto.BrandDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface BrandMapper {
    BrandMapper BRAND_MAPPER = Mappers.getMapper(BrandMapper.class);

    @Mapping(target = "products", ignore = true)
    Brand toBrand(BrandDTO brandDTO);

    BrandDTO toBrandDTO(Brand brand);

    List<Brand> toBrandList(List<BrandDTO> brandDTOS);

    List<BrandDTO> toBrandDTOList(List<Brand> brands);
}

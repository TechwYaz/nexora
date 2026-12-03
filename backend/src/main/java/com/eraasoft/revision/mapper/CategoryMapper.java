package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Category;
import com.eraasoft.revision.model.dto.CategoryDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryMapper {
    CategoryMapper CATEGORY_MAPPER = Mappers.getMapper(CategoryMapper.class);

    @Mapping(source = "parentId", target = "parent.id")
    @Mapping(target = "products", ignore = true)
    Category toCategory(CategoryDTO categoryDTO);

    @Mapping(source = "parent.id", target = "parentId")
    CategoryDTO toCategoryDTO(Category category);

    List<Category> toCategoryList(List<CategoryDTO> categoryDTOS);

    List<CategoryDTO> toCategoryDTOList(List<Category> categories);
}

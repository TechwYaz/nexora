package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.MenuItem;
import com.eraasoft.revision.model.dto.MenuItemDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MenuItemMapper {
    MenuItemMapper MENU_ITEM_MAPPER = Mappers.getMapper(MenuItemMapper.class);

    @Mapping(source = "restaurantId", target = "restaurant.id")
    MenuItem toMenuItem(MenuItemDTO menuItemDTO);

    @Mapping(source = "restaurant.id", target = "restaurantId")
    MenuItemDTO toMenuItemDTO(MenuItem menuItem);

    List<MenuItem> toMenuItemList(List<MenuItemDTO> menuItemDTOS);

    List<MenuItemDTO> toMenuItemDTOList(List<MenuItem> menuItems);
}

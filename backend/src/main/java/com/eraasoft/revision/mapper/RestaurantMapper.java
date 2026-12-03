package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Restaurant;
import com.eraasoft.revision.model.dto.RestaurantDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {MenuItemMapper.class})
public interface RestaurantMapper {
    RestaurantMapper RESTAURANT_MAPPER = Mappers.getMapper(RestaurantMapper.class);

    @Mapping(source = "companyId", target = "company.id")
    Restaurant toRestaurant(RestaurantDTO restaurantDTO);

    @Mapping(source = "company.id", target = "companyId")
    RestaurantDTO toRestaurantDTO(Restaurant restaurant);

    List<Restaurant> toRestaurantList(List<RestaurantDTO> restaurantDTOS);

    List<RestaurantDTO> toRestaurantDTOList(List<Restaurant> restaurants);
}

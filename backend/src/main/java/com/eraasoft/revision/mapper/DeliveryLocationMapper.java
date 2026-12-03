package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.DeliveryLocation;
import com.eraasoft.revision.model.dto.DeliveryLocationDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DeliveryLocationMapper {
    DeliveryLocationMapper DELIVERY_LOCATION_MAPPER = Mappers.getMapper(DeliveryLocationMapper.class);

    @Mapping(source = "userId", target = "user.id")
    @Mapping(source = "addressId", target = "address.id")
    DeliveryLocation toDeliveryLocation(DeliveryLocationDTO deliveryLocationDTO);

    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "address.id", target = "addressId")
    DeliveryLocationDTO toDeliveryLocationDTO(DeliveryLocation deliveryLocation);

    List<DeliveryLocation> toDeliveryLocationList(List<DeliveryLocationDTO> deliveryLocationDTOS);

    List<DeliveryLocationDTO> toDeliveryLocationDTOList(List<DeliveryLocation> deliveryLocations);
}

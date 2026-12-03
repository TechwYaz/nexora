package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.DeliveryZone;
import com.eraasoft.revision.model.dto.DeliveryZoneDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DeliveryZoneMapper {
    DeliveryZoneMapper DELIVERY_ZONE_MAPPER = Mappers.getMapper(DeliveryZoneMapper.class);

    @Mapping(source = "companyId", target = "company.id")
    DeliveryZone toDeliveryZone(DeliveryZoneDTO deliveryZoneDTO);

    @Mapping(source = "company.id", target = "companyId")
    DeliveryZoneDTO toDeliveryZoneDTO(DeliveryZone deliveryZone);

    List<DeliveryZone> toDeliveryZoneList(List<DeliveryZoneDTO> deliveryZoneDTOS);

    List<DeliveryZoneDTO> toDeliveryZoneDTOList(List<DeliveryZone> deliveryZones);
}

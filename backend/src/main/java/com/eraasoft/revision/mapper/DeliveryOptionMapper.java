package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.DeliveryOption;
import com.eraasoft.revision.model.dto.DeliveryOptionDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface DeliveryOptionMapper {
    DeliveryOptionMapper DELIVERY_OPTION_MAPPER = Mappers.getMapper(DeliveryOptionMapper.class);

    @Mapping(target = "orders", ignore = true)
    DeliveryOption toDeliveryOption(DeliveryOptionDTO deliveryOptionDTO);

    DeliveryOptionDTO toDeliveryOptionDTO(DeliveryOption deliveryOption);

    List<DeliveryOption> toDeliveryOptionList(List<DeliveryOptionDTO> deliveryOptionDTOS);

    List<DeliveryOptionDTO> toDeliveryOptionDTOList(List<DeliveryOption> deliveryOptions);
}

package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.OrderItem;
import com.eraasoft.revision.model.dto.OrderItemDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface OrderItemMapper {
    OrderItemMapper ORDER_ITEM_MAPPER = Mappers.getMapper(OrderItemMapper.class);

    @Mapping(source = "orderId", target = "order.id")
    @Mapping(source = "productId", target = "product.id")
    OrderItem toOrderItem(OrderItemDTO orderItemDTO);

    @Mapping(source = "order.id", target = "orderId")
    @Mapping(source = "product.id", target = "productId")
    OrderItemDTO toOrderItemDTO(OrderItem orderItem);

    List<OrderItem> toOrderItemList(List<OrderItemDTO> orderItemDTOS);

    List<OrderItemDTO> toOrderItemDTOList(List<OrderItem> orderItems);
}

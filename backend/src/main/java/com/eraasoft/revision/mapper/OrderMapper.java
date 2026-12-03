package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Order;
import com.eraasoft.revision.model.dto.OrderDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {OrderItemMapper.class, PaymentMapper.class})
public interface OrderMapper {
    OrderMapper ORDER_MAPPER = Mappers.getMapper(OrderMapper.class);

    @Mapping(source = "userId", target = "user.id")
    @Mapping(source = "addressId", target = "address.id")
    @Mapping(source = "deliveryOptionId", target = "deliveryOption.id")
    Order toOrder(OrderDTO orderDTO);

    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "address.id", target = "addressId")
    @Mapping(source = "deliveryOption.id", target = "deliveryOptionId")
    OrderDTO toOrderDTO(Order order);

    List<Order> toOrderList(List<OrderDTO> orderDTOS);

    List<OrderDTO> toOrderDTOList(List<Order> orders);
}

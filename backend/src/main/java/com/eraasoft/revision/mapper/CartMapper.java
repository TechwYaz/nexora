package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Cart;
import com.eraasoft.revision.model.dto.CartDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {CartItemMapper.class})
public interface CartMapper {
    CartMapper CART_MAPPER = Mappers.getMapper(CartMapper.class);

    @Mapping(source = "userId", target = "user.id")
    Cart toCart(CartDTO cartDTO);

    @Mapping(source = "user.id", target = "userId")
    CartDTO toCartDTO(Cart cart);

    List<Cart> toCartList(List<CartDTO> cartDTOS);

    List<CartDTO> toCartDTOList(List<Cart> carts);
}

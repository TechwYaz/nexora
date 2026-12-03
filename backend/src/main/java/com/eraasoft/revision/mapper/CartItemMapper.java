package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.CartItem;
import com.eraasoft.revision.model.dto.CartItemDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CartItemMapper {
    CartItemMapper CART_ITEM_MAPPER = Mappers.getMapper(CartItemMapper.class);

    @Mapping(source = "cartId", target = "cart.id")
    @Mapping(source = "productId", target = "product.id")
    @Mapping(source = "colorId", target = "color.id")
    CartItem toCartItem(CartItemDTO cartItemDTO);

    @Mapping(source = "cart.id", target = "cartId")
    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "color.id", target = "colorId")
    CartItemDTO toCartItemDTO(CartItem cartItem);

    List<CartItem> toCartItemList(List<CartItemDTO> cartItemDTOS);

    List<CartItemDTO> toCartItemDTOList(List<CartItem> cartItems);
}

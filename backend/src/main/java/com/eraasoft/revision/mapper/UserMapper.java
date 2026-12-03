package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.User;
import com.eraasoft.revision.model.dto.UserDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {
        UserPreferenceMapper.class,
        NotificationPreferenceMapper.class,
        AddressMapper.class
})
public interface UserMapper {
    UserMapper USER_MAPPER = Mappers.getMapper(UserMapper.class);

    @Mapping(source = "password", target = "passwordHash")
    @Mapping(target = "sessions", ignore = true)
    @Mapping(target = "passwordResetTokens", ignore = true)
    @Mapping(target = "deliveryLocation", ignore = true)
    @Mapping(target = "company", ignore = true)
    @Mapping(target = "cart", ignore = true)
    @Mapping(target = "orders", ignore = true)
    @Mapping(target = "reviews", ignore = true)
    User toUser(UserDTO userDTO);

    @Mapping(source = "passwordHash", target = "password")
    UserDTO toUserDTO(User user);

    List<User> toUserList(List<UserDTO> userDTOS);

    List<UserDTO> toUserDTOList(List<User> users);
}

package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.PasswordResetToken;
import com.eraasoft.revision.model.dto.PasswordResetTokenDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PasswordResetTokenMapper {
    PasswordResetTokenMapper PASSWORD_RESET_TOKEN_MAPPER = Mappers.getMapper(PasswordResetTokenMapper.class);

    @Mapping(source = "userId", target = "user.id")
    @Mapping(target = "tokenHash", ignore = true)
    PasswordResetToken toPasswordResetToken(PasswordResetTokenDTO passwordResetTokenDTO);

    @Mapping(source = "user.id", target = "userId")
    PasswordResetTokenDTO toPasswordResetTokenDTO(PasswordResetToken passwordResetToken);

    List<PasswordResetToken> toPasswordResetTokenList(List<PasswordResetTokenDTO> passwordResetTokenDTOS);

    List<PasswordResetTokenDTO> toPasswordResetTokenDTOList(List<PasswordResetToken> passwordResetTokens);
}

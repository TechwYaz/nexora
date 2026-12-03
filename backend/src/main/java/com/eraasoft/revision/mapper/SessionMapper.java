package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Session;
import com.eraasoft.revision.model.dto.SessionDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface SessionMapper {
    SessionMapper SESSION_MAPPER = Mappers.getMapper(SessionMapper.class);

    @Mapping(source = "userId", target = "user.id")
    @Mapping(target = "refreshTokenHash", ignore = true)
    Session toSession(SessionDTO sessionDTO);

    @Mapping(source = "user.id", target = "userId")
    SessionDTO toSessionDTO(Session session);

    List<Session> toSessionList(List<SessionDTO> sessionDTOS);

    List<SessionDTO> toSessionDTOList(List<Session> sessions);
}

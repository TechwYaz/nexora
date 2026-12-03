package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.UserPreference;
import com.eraasoft.revision.model.dto.UserPreferenceDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UserPreferenceMapper {
    UserPreferenceMapper USER_PREFERENCE_MAPPER = Mappers.getMapper(UserPreferenceMapper.class);

    @Mapping(source = "userId", target = "user.id")
    UserPreference toUserPreference(UserPreferenceDTO userPreferenceDTO);

    @Mapping(source = "user.id", target = "userId")
    UserPreferenceDTO toUserPreferenceDTO(UserPreference userPreference);

    List<UserPreference> toUserPreferenceList(List<UserPreferenceDTO> userPreferenceDTOS);

    List<UserPreferenceDTO> toUserPreferenceDTOList(List<UserPreference> userPreferences);
}

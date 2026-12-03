package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.NotificationPreference;
import com.eraasoft.revision.model.dto.NotificationPreferenceDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NotificationPreferenceMapper {
    NotificationPreferenceMapper NOTIFICATION_PREFERENCE_MAPPER = Mappers.getMapper(NotificationPreferenceMapper.class);

    @Mapping(source = "userId", target = "user.id")
    NotificationPreference toNotificationPreference(NotificationPreferenceDTO notificationPreferenceDTO);

    @Mapping(source = "user.id", target = "userId")
    NotificationPreferenceDTO toNotificationPreferenceDTO(NotificationPreference notificationPreference);

    List<NotificationPreference> toNotificationPreferenceList(List<NotificationPreferenceDTO> notificationPreferenceDTOS);

    List<NotificationPreferenceDTO> toNotificationPreferenceDTOList(List<NotificationPreference> notificationPreferences);
}

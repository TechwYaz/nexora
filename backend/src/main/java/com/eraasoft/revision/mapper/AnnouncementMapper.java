package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Announcement;
import com.eraasoft.revision.model.dto.AnnouncementDTO;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AnnouncementMapper {
    AnnouncementMapper ANNOUNCEMENT_MAPPER = Mappers.getMapper(AnnouncementMapper.class);

    Announcement toAnnouncement(AnnouncementDTO announcementDTO);

    AnnouncementDTO toAnnouncementDTO(Announcement announcement);

    List<Announcement> toAnnouncementList(List<AnnouncementDTO> announcementDTOS);

    List<AnnouncementDTO> toAnnouncementDTOList(List<Announcement> announcements);
}

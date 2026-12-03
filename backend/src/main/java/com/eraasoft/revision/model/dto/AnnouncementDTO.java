package com.eraasoft.revision.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AnnouncementDTO {

    private Long id;
    private String text;
    private String linkUrl;
    private Boolean isActive;
    private LocalDateTime startsAt;
    private LocalDateTime endsAt;
}

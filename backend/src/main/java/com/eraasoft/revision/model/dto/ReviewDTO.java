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
public class ReviewDTO {

    private Long id;
    private Long productId;
    private Long userId;
    private Integer rating;
    private String title;
    private String body;
    private Boolean isApproved;
    private LocalDateTime createdAt;
}

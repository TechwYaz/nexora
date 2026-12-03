package com.eraasoft.revision.model.dto;

import com.eraasoft.revision.model.Vertical;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CategoryDTO {

    private Long id;
    private String name;
    private String slug;
    private Vertical vertical;
    private Long parentId;
    private List<CategoryDTO> children;
}

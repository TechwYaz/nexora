
package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Role;
import com.eraasoft.revision.model.dto.RoleDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "sprind")
public interface RoleMapper {

    Role toRole(RoleDTO roleDTO);
    RoleDTO toRoleDTO(Role role);
    List<Role> toRoleList(List<RoleDTO> roleDTOS);
    List<RoleDTO> toRoleDTOList(List<Role> roles);

}
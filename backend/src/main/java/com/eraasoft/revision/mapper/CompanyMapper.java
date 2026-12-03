package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Company;
import com.eraasoft.revision.model.dto.CompanyDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring", uses = {DeliveryZoneMapper.class})
public interface CompanyMapper {
    CompanyMapper COMPANY_MAPPER = Mappers.getMapper(CompanyMapper.class);

    @Mapping(source = "ownerId", target = "owner.id")
    @Mapping(target = "products", ignore = true)
    @Mapping(target = "restaurants", ignore = true)
    Company toCompany(CompanyDTO companyDTO);

    @Mapping(source = "owner.id", target = "ownerId")
    CompanyDTO toCompanyDTO(Company company);

    List<Company> toCompanyList(List<CompanyDTO> companyDTOS);

    List<CompanyDTO> toCompanyDTOList(List<Company> companies);
}

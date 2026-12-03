package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Address;
import com.eraasoft.revision.model.dto.AddressDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AddressMapper {
    AddressMapper ADDRESS_MAPPER = Mappers.getMapper(AddressMapper.class);

    @Mapping(source = "userId", target = "user.id")
    @Mapping(target = "orders", ignore = true)
    Address toAddress(AddressDTO addressDTO);

    @Mapping(source = "user.id", target = "userId")
    AddressDTO toAddressDTO(Address address);

    List<Address> toAddressList(List<AddressDTO> addressDTOS);

    List<AddressDTO> toAddressDTOList(List<Address> addresses);
}

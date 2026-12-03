package com.eraasoft.revision.service.impl;

import com.eraasoft.revision.model.dto.AccountDTO;
import com.eraasoft.revision.model.dto.RoleDTO;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

public class CustomUserDetails implements UserDetails {


    private AccountDTO accountDTO;
    public CustomUserDetails(AccountDTO accountDTO) {
        this.accountDTO = accountDTO;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<SimpleGrantedAuthority> roles = new ArrayList<>();
//        for(RoleDTO roleDTO : accountDTO.getRoles()){
//            roles.add(new SimpleGrantedAuthority(roleDTO.getRoleName()));
//        }
        return accountDTO.getRoles().stream().map(roleDTO -> new SimpleGrantedAuthority(roleDTO.getRoleName())).collect(Collectors.toList());
    }

    @Override
    public String getPassword() {
        return accountDTO.getPassword();
    }

    @Override
    public String getUsername() {
        return accountDTO.getUserName();
    }
}

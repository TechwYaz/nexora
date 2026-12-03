package com.eraasoft.revision.service.impl.provider;

import com.eraasoft.revision.mapper.AccountMapper;
import com.eraasoft.revision.model.Account;
import com.eraasoft.revision.model.dto.AccountDTO;
import com.eraasoft.revision.repo.AccountRepo;
import com.eraasoft.revision.service.AccountService;
import jakarta.transaction.SystemException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class CustomAuthProvider implements AuthenticationProvider {
 private AccountService accountService;
    @Autowired
    public CustomAuthProvider(AccountService accountService) {
        this.accountService = accountService;
    }

    @Override
    public Authentication authenticate(Authentication authentication) throws AuthenticationException {
        String userName = authentication.getPrincipal().toString();
        AccountDTO accountDTO = accountService.getByUserName(userName);
        String password = authentication.getCredentials().toString();
        List<SimpleGrantedAuthority> roles = getAuthorities(accountDTO);

        if (password.equals(accountDTO.getPassword())){
            throw new RuntimeException("userName not found");
        }
        return new UsernamePasswordAuthenticationToken(userName,password,roles);

    }

    @Override
    public boolean supports(Class<?> authentication) {
        return authentication.equals(UsernamePasswordAuthenticationToken.class);
    }
    private List<SimpleGrantedAuthority> getAuthorities(AccountDTO accountDTO){

        return accountDTO.getRoles().stream().map(roleDTO -> new SimpleGrantedAuthority(roleDTO.getRoleName())).collect(Collectors.toList());
    }
}

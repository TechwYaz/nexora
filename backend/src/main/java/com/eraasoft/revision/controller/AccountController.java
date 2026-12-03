package com.eraasoft.revision.controller;

import com.eraasoft.revision.model.dto.AccountDTO;
import com.eraasoft.revision.service.AccountService;
import com.eraasoft.revision.service.token.TokenHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("acc/v1/")
public class AccountController {

    private AccountService accountService;
    private TokenHandler tokenHandler;

    @Autowired
    public AccountController(AccountService accountService, TokenHandler tokenHandler) {
        this.accountService = accountService;
        this.tokenHandler = tokenHandler;
    }

    @GetMapping("/user")
    ResponseEntity<AccountDTO> getStudentByUserName(@RequestParam String userName){return ResponseEntity.ok(accountService.getByUserName(userName));}
    @GetMapping("/get-token")
    ResponseEntity<String> getToken(String userName){return ResponseEntity.ok(tokenHandler.createToken(accountService.getByUserName(userName))) ;}
}

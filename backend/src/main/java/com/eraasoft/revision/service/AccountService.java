package com.eraasoft.revision.service;



import com.eraasoft.revision.model.dto.AccountDTO;

import java.util.List;

public interface AccountService {



    AccountDTO getByUserName(String username);
    AccountDTO createAccount(AccountDTO accountDTO);

}

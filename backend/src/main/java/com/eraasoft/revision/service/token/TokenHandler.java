package com.eraasoft.revision.service.token;

import com.eraasoft.revision.model.dto.AccountDTO;
import com.eraasoft.revision.service.AccountService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Duration;
import java.util.Date;
import java.util.Objects;
import java.util.stream.Collectors;

@Component
public class TokenHandler {
    private final Key signingKey;
    private final Duration time;
    private final JwtParser jwtParser;
    @Autowired
    private AccountService accountService;

    public TokenHandler(JWTToken jwtToken) {
        String secretKey = jwtToken.getSecret();
        this.time = jwtToken.getTime();
        this.signingKey = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
        this.jwtParser = Jwts.parserBuilder().setSigningKey(this.signingKey).build();
    }

    public String createToken(AccountDTO accountDTO){
        Date issueDate = new Date();
        Date expirationDate = Date.from(issueDate.toInstant().plus(time));
        return Jwts.builder()
                .signWith(signingKey)
                .setSubject(accountDTO.getUserName())
                .setIssuedAt(issueDate)
                .setExpiration(expirationDate)
                .claim("address", accountDTO.getAddress())
                .claim("roles", accountDTO.getRoles().stream().map(roleDTO -> roleDTO.getRoleName()).collect(Collectors.toList()))
                .compact();
    }
    public String getSubject(String token) {
        return jwtParser.parseClaimsJws(token).getBody().getSubject();
    }

    public boolean validateToken(String token){
        if (jwtParser.isSigned(token)){
            Claims claims = jwtParser.parseClaimsJws(token).getBody();
            String userName = claims.getSubject();
            Date issueDate = claims.getIssuedAt();
            Date expirationDate = claims.getExpiration();

            AccountDTO accountDTO = accountService.getByUserName(userName);
            return Objects.nonNull(accountDTO)
                                    && expirationDate.after(new Date())
                                    && issueDate.before(expirationDate);


        }
        return false;}
}

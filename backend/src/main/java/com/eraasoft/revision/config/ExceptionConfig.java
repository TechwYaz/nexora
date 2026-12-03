package com.eraasoft.revision.config;

import com.eraasoft.revision.controller.vm.ExceptionResponse;
import com.eraasoft.revision.service.bundleMessages.BundleMessage;
import com.eraasoft.revision.service.bundleMessages.BundleMessageService;
import io.jsonwebtoken.JwtException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.util.ArrayList;
import java.util.List;

@ControllerAdvice
public class ExceptionConfig {
    private BundleMessageService bundleMessageService;
    @Autowired
    public ExceptionConfig(BundleMessageService bundleMessageService) {
        this.bundleMessageService = bundleMessageService;
    }

    @ExceptionHandler(JwtException.class)
    public ResponseEntity<ExceptionResponse> handleJwtException(JwtException e){
        BundleMessage bundleMessage = new BundleMessage("Unauthorized", "Unauthorized", "Unauthorized");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new ExceptionResponse(bundleMessage));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ExceptionResponse> handelRuntimeException(Exception e){
        String key = e.getMessage() != null ? e.getMessage() : "Request failed";
        BundleMessage bundleMessage = new BundleMessage(bundleMessageService.getMessage(key), bundleMessageService.getMessageAR(key), bundleMessageService.getMessageEN(key));
        HttpStatus status = "Unauthorized".equalsIgnoreCase(key) ? HttpStatus.UNAUTHORIZED
                : key.toLowerCase().contains("not found") ? HttpStatus.NOT_FOUND
                : HttpStatus.BAD_REQUEST;
        return ResponseEntity.status(status).body(new ExceptionResponse(bundleMessage));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<List<BundleMessage>> handelRuntimeException(MethodArgumentNotValidException e){
        List<BundleMessage> bundleMessages = new ArrayList<>();

        e.getBindingResult().getFieldErrors().stream().forEach(fieldError -> {
            BundleMessage bundleMessage = new BundleMessage();
            bundleMessage.setMessage(bundleMessageService.getMessage(fieldError.getDefaultMessage()));
            bundleMessages.add(bundleMessage);
        });
        return ResponseEntity.badRequest().body(bundleMessages);}

}



package com.eraasoft.revision.service.bundleMessages;

import org.springframework.context.i18n.LocaleContext;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class BundleMessageService{
    private ResourceBundleMessageSource messageSource;
public BundleMessageService(ResourceBundleMessageSource messageSource){
    this.messageSource = messageSource;
}
    public String getMessageAR(String key){
        String k = key != null ? key : "Unknown error";
        return messageSource.getMessage(k, null, k, new Locale("ar"));
    }
    public String getMessageEN(String key){
        String k = key != null ? key : "Unknown error";
        return messageSource.getMessage(k, null, k, new Locale("en"));
    }
    public BundleMessage getMessageAREN(String key ){
        return new BundleMessage(getMessageAR(key), getMessageEN(key), null);
    }
    public String getMessage(String key){
        String k = key != null ? key : "Unknown error";
        return messageSource.getMessage(k, null, k, LocaleContextHolder.getLocale());
    }
    }


package com.eraasoft.revision.controller.vm;

import com.eraasoft.revision.service.bundleMessages.BundleMessage;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ExceptionResponse {
    BundleMessage message;
}

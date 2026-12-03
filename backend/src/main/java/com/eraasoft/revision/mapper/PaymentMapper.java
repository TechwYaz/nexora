package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Payment;
import com.eraasoft.revision.model.dto.PaymentDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PaymentMapper {
    PaymentMapper PAYMENT_MAPPER = Mappers.getMapper(PaymentMapper.class);

    @Mapping(source = "orderId", target = "order.id")
    Payment toPayment(PaymentDTO paymentDTO);

    @Mapping(source = "order.id", target = "orderId")
    PaymentDTO toPaymentDTO(Payment payment);

    List<Payment> toPaymentList(List<PaymentDTO> paymentDTOS);

    List<PaymentDTO> toPaymentDTOList(List<Payment> payments);
}

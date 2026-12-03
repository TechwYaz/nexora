package com.eraasoft.revision.mapper;

import com.eraasoft.revision.model.Review;
import com.eraasoft.revision.model.dto.ReviewDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ReviewMapper {
    ReviewMapper REVIEW_MAPPER = Mappers.getMapper(ReviewMapper.class);

    @Mapping(source = "productId", target = "product.id")
    @Mapping(source = "userId", target = "user.id")
    Review toReview(ReviewDTO reviewDTO);

    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "user.id", target = "userId")
    ReviewDTO toReviewDTO(Review review);

    List<Review> toReviewList(List<ReviewDTO> reviewDTOS);

    List<ReviewDTO> toReviewDTOList(List<Review> reviews);
}

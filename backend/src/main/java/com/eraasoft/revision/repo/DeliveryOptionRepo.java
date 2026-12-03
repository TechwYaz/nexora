package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.DeliveryOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeliveryOptionRepo extends JpaRepository<DeliveryOption, Long> {
}

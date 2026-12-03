package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.DeliveryLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeliveryLocationRepo extends JpaRepository<DeliveryLocation, Long> {
}

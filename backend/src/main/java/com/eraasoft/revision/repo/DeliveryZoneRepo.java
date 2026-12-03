package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.DeliveryZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DeliveryZoneRepo extends JpaRepository<DeliveryZone, Long> {
}

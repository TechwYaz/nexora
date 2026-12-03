package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.PriceTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PriceTierRepo extends JpaRepository<PriceTier, Long> {
}

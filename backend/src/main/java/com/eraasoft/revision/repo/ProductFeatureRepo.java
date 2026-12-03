package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.ProductFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductFeatureRepo extends JpaRepository<ProductFeature, Long> {
}

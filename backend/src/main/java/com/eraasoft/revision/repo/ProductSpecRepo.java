package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.ProductSpec;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductSpecRepo extends JpaRepository<ProductSpec, Long> {
}

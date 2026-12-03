package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.ProductColor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductColorRepo extends JpaRepository<ProductColor, Long> {
}

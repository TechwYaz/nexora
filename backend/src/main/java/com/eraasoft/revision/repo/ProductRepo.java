package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.Product;
import com.eraasoft.revision.model.Vertical;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepo extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);

    List<Product> findByCompanyId(Long companyId);

    Page<Product> findByVerticalAndIsActiveTrue(Vertical vertical, Pageable pageable);
}

package com.eraasoft.revision.repo;


import com.eraasoft.revision.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepo extends JpaRepository<Role, Long> {
//    Optional<Role> findByRole(String role);
}

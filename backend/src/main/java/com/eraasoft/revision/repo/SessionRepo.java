package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SessionRepo extends JpaRepository<Session, Long> {
    List<Session> findByUserId(Long userId);
}

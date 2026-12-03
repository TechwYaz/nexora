package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.UserPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserPreferenceRepo extends JpaRepository<UserPreference, Long> {
    List<UserPreference> findByUserId(Long userId);
}

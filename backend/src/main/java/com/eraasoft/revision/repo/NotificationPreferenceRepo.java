package com.eraasoft.revision.repo;

import com.eraasoft.revision.model.NotificationPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationPreferenceRepo extends JpaRepository<NotificationPreference, Long> {
}

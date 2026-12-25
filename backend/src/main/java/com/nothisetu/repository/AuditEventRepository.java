package com.nothisetu.repository;

import com.nothisetu.domain.AuditEventEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditEventRepository extends JpaRepository<AuditEventEntity, String> {
    List<AuditEventEntity> findTop100ByOrderByCreatedAtDesc();
}

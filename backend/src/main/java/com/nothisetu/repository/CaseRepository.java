package com.nothisetu.repository;

import com.nothisetu.domain.CaseEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CaseRepository extends JpaRepository<CaseEntity, String> {
    List<CaseEntity> findByCitizenIdOrderByUpdatedAtDesc(String citizenId);
    Optional<CaseEntity> findByIdAndCitizenId(String id, String citizenId);
    List<CaseEntity> findByAssignedOfficerIdAndStatusNotOrderByUpdatedAtDesc(String officerId, String excludedStatus);
    List<CaseEntity> findByStatusNotOrderByUpdatedAtDesc(String excludedStatus);
}

package com.nothisetu.repository;

import com.nothisetu.domain.DocumentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DocumentRepository extends JpaRepository<DocumentEntity, String> {
    List<DocumentEntity> findByCitizenId(String citizenId);
    Optional<DocumentEntity> findByIdAndCitizenId(String id, String citizenId);
}

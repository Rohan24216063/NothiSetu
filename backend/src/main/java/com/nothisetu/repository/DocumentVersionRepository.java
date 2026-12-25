package com.nothisetu.repository;

import com.nothisetu.domain.DocumentVersionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentVersionRepository extends JpaRepository<DocumentVersionEntity, String> {
    List<DocumentVersionEntity> findByDocumentIdOrderByVersionAsc(String documentId);
}

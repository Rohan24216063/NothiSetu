package com.nothisetu.repository;

import com.nothisetu.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CitizenRepository extends JpaRepository<CitizenEntity, String> {
    Optional<CitizenEntity> findByBrn(String brn);
    Optional<CitizenEntity> findByNid(String nid);
}

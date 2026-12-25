package com.nothisetu.repository;

import com.nothisetu.domain.StaffAccountEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffAccountRepository extends JpaRepository<StaffAccountEntity, String> {
    Optional<StaffAccountEntity> findByStaffId(String staffId);
}

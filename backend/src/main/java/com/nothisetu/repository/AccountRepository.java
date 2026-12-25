package com.nothisetu.repository;

import com.nothisetu.domain.AccountEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<AccountEntity, String> {
    Optional<AccountEntity> findByCitizenId(String citizenId);
    List<AccountEntity> findByVerifiedMobile(String verifiedMobile);
}

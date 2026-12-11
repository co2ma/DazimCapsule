package com.co2ma.dazimcapsule.uniqueLinkGenerate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CapsuleLinkRepository extends JpaRepository<CapsuleLink, Long> {
    Optional<CapsuleLink> findByUniqueLink(String uniqueLink);

    List<CapsuleLink> findByExpirationDateAndIsDone(LocalDate expirationDate, boolean isDone);

    @Modifying
    @Query("update CapsuleLink link set link.isDone = true where link.id in :ids")
    int markAllAsDone(@Param("ids") List<Long> ids);
}

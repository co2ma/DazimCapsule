package com.co2ma.dazimcapsule.capsule;

import com.co2ma.dazimcapsule.uniqueLinkGenerate.CapsuleLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CapsuleEntryRepository extends JpaRepository<CapsuleEntry,Long> {
    List<CapsuleEntry> findByCapsuleLinkAndIsProcessed(CapsuleLink capsuleLink, boolean isProcessed);
    List<CapsuleEntry> findByCapsuleLinkInAndIsProcessed(List<CapsuleLink> capsuleLinks, boolean isProcessed);

    @Modifying
    @Query("update CapsuleEntry entry set entry.isProcessed = true where entry.id in :ids")
    int markAllAsProcessed(@Param("ids") List<Long> ids);
}

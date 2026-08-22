package com.co2ma.dazimcapsule.scheduler;

import com.co2ma.dazimcapsule.capsule.CapsuleEntry;
import com.co2ma.dazimcapsule.capsule.CapsuleEntryRepository;
import com.co2ma.dazimcapsule.capsule.CapsuleEntryService;
import com.co2ma.dazimcapsule.uniqueLinkGenerate.CapsuleLink;
import com.co2ma.dazimcapsule.uniqueLinkGenerate.CapsuleLinkRepository;
import com.co2ma.dazimcapsule.uniqueLinkGenerate.CapsuleLinkService;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailBatchService {

    private final CapsuleLinkService capsuleLinkService;
    private final CapsuleEntryService capsuleEntryService;
    private final EmailSendService emailSendService;

    public void run(int tmp) throws MessagingException {
        List<CapsuleLink> links = capsuleLinkService.findByExpirationDateAndIsDone(LocalDate.now().plusDays(tmp));
        Map<Long, List<CapsuleEntry>> entriesByLinkId = capsuleEntryService
                .findByCapsuleLinksAndIsProcessed(links)
                .stream()
                .collect(Collectors.groupingBy(entry -> entry.getCapsuleLink().getId()));

        for(CapsuleLink link : links) {
            log.info("Link: {}", link);
            List<CapsuleEntry> entries = entriesByLinkId.getOrDefault(link.getId(), List.of());

            emailSendService.emailProcess(entries);
            link.markAsDone();
        }
        capsuleLinkService.markAllAsDone(links.stream().map(CapsuleLink::getId).toList());
    }
}

package com.co2ma.dazimcapsule.scheduler;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class EmailScheduler {

    private final EmailBatchService emailBatchService;

    @Scheduled(cron = "0 30 0 * * *")
    public void sendEmail() {
        emailBatchService.run(0);
    }

}

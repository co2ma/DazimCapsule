package com.co2ma.dazimcapsule.scheduler;

import com.co2ma.dazimcapsule.capsule.CapsuleEntry;
import com.co2ma.dazimcapsule.capsule.CapsuleEntryService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.util.HtmlUtils;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailSendService {

    private final JavaMailSender mailSender;
    private final CapsuleEntryService capsuleEntryService;

    @Value("${spring.mail.username}")
    private String from;

    public boolean emailProcess(List<CapsuleEntry> capsuleEntryList) {
        String body = buildBody(capsuleEntryList);
        boolean allSucceeded = true;
        for(CapsuleEntry capsuleEntry : capsuleEntryList){
            try {
                sendEmail(capsuleEntry.getEmail(), capsuleEntry.getName(), body);
                capsuleEntry.markAsProcessed();
                capsuleEntryService.saveTrue(capsuleEntry);
            } catch (MessagingException e) {
                allSucceeded = false;
                log.error("이메일 전송 실패 [{}]: {}", capsuleEntry.getEmail(), e.getMessage());
            }
        }
        return allSucceeded;
    }

    private void sendEmail(String to, String name, String body) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(from);
        helper.setTo(to);
        helper.setSubject("[다짐 캡슐] 미래의 당신에게 편지가 도착했습니다");
        helper.setText(buildHtml(name, body), true);
        helper.addInline("night-letter", new ClassPathResource("mail/night-letter.jpg"), "image/jpeg");

        mailSender.send(message);
    }

    private String buildBody(List<CapsuleEntry> entries) {
        StringBuilder letters = new StringBuilder();
        for (CapsuleEntry entry : entries) {
            if (!letters.isEmpty()) {
                letters.append("<div style=\"border-top:1px dashed #d8ad76;margin:24px 0\"></div>");
            }
            String body = HtmlUtils.htmlEscape(entry.getBody(), "UTF-8")
                    .replace("\r\n", "\n").replace('\r', '\n').replace("\n", "<br>");
            letters.append("""
                    <h2 style="margin:0 0 10px;color:#1b1b38;font-size:19px;line-height:1.5;font-weight:700">
                      <span style="color:#b97728">✦</span>&nbsp; %s님의 편지
                    </h2>
                    <p style="margin:0;color:#313047;font-size:16px;line-height:1.8">%s</p>
                    """.formatted(HtmlUtils.htmlEscape(entry.getName(), "UTF-8"), body));
        }
        return letters.toString();
    }

    private String buildHtml(String userName, String body) {
        return """
                <!doctype html>
                <html lang="ko">
                <head>
                  <meta charset="utf-8">
                  <meta name="viewport" content="width=device-width,initial-scale=1">
                  <title>다짐 캡슐이 열렸어요</title>
                  <style>
                    @font-face {
                      font-family:Pretendard;
                      src:local('Pretendard Variable'),url('https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2');
                      font-weight:100 900;
                      font-display:swap;
                    }
                  </style>
                </head>
                <body style="margin:0;padding:0">
                  <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0">
                    <tr><td align="left">
                      <table role="presentation" width="600" align="left" cellpadding="0" cellspacing="0" border="0" bgcolor="#131535"
                        style="margin:0;width:600px;table-layout:fixed;background-color:#131535">
                        <tr><td><img src="cid:night-letter" width="600" alt="열린 다짐 캡슐 속 편지"
                          style="display:block;width:600px;height:auto;border:0"></td></tr>
                        <tr><td align="center" style="padding:32px 24px 0;color:#fff0d8;
                          font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;overflow-wrap:anywhere;word-break:break-word">
                          <h1 style="font-size:34px;letter-spacing:-1px;line-height:1.4;margin:0 0 8px;font-weight:700">다짐 캡슐이 열렸어요</h1>
                          <p style="margin:0;font-size:16px;line-height:1.6;color:#ffdaa0">%s님께 전하는 이야기</p>
                          <div style="max-width:560px;margin:22px auto 0;font-size:15px;line-height:1.8;color:#e6e4f4;word-break:keep-all">
                            <p style="margin:0 0 12px;color:#fff0d8">긴 시간을 건너, 드디어 당신에게 캡슐이 도착했습니다. 🌙</p>
                            <p style="margin:0 0 12px">그 시절의 추억, 간절했던 소망, 두근거리던 설렘, 그리고 다짐들이 오랜 잠에서 깨어났어요.<br>
                              캡슐을 닫던 그 순간, 당신은 어떤 마음이었을까요?</p>
                            <p style="margin:0">당신의 소중한 친구, 사랑하는 사람, 함께했던 이들이 그날 어떤 이야기를 남겼는지, 지금부터 함께 열어볼까요?</p>
                          </div>
                          <table role="presentation" width="80%%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin:16px auto 18px">
                            <tr>
                              <td><div style="border-top:1px solid #c49c68"></div></td>
                              <td align="center" width="44" style="color:#ffd998;font-size:22px;line-height:26px">✦</td>
                              <td><div style="border-top:1px solid #c49c68"></div></td>
                            </tr>
                          </table>
                          <table role="presentation" width="100%%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed">
                            <tr><td align="left" bgcolor="#fff6e7" style="border-radius:18px;padding:30px 32px;
                              font-family:Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;overflow-wrap:anywhere;word-break:break-word">
                              <p style="margin:0 0 18px;text-align:center;font-size:14px;font-weight:700;letter-spacing:2px;color:#8d581f">모두의 다짐</p>
                              %s
                            </td></tr>
                          </table>
                          <p style="color:#efdfcd;font-size:14px;letter-spacing:1px;margin:0;padding:24px 0 28px">
                            다짐 캡슐 <span style="color:#ffd998">✦</span> 미래의 나에게 보내는 편지
                          </p>
                        </td></tr>
                      </table>
                    </td></tr>
                  </table>
                </body>
                </html>
                """.formatted(HtmlUtils.htmlEscape(userName, "UTF-8"), body);
    }
}

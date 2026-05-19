// 배포(prod) 시 OpenVidu REST 연결 가능 여부를 기동 직후 로그로 확인한다
package com.marrygoround.backend.global.config;

import io.openvidu.java.client.OpenVidu;
import io.openvidu.java.client.OpenViduHttpException;
import io.openvidu.java.client.OpenViduJavaClientException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.annotation.Profile;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@Profile("!local")
public class OpenViduStartupVerifier {

    private final OpenVidu openVidu;

    @Value("${openvidu.url}")
    private String openViduUrl;

    @EventListener(ApplicationReadyEvent.class)
    public void verifyOpenViduReachable() {
        try {
            openVidu.fetch();
            log.info(
                    "OpenVidu REST 연결 확인: url={}, activeSessions={}",
                    openViduUrl,
                    openVidu.getActiveSessions().size());
        } catch (OpenViduHttpException e) {
            log.error(
                    "OpenVidu REST HTTP 오류: url={}, status={}, message={}. "
                            + "EC2 .env의 OPENVIDU_SECRET이 openvidu 컨테이너와 동일한지 확인하세요.",
                    openViduUrl,
                    e.getStatus(),
                    e.getMessage(),
                    e);
        } catch (OpenViduJavaClientException e) {
            log.error(
                    "OpenVidu REST 연결 실패: url={}, message={}. "
                            + "OPENVIDU_URL 포트가 OPENVIDU_HTTPS_PORT(배포 443)와 같은지, docker ps | grep openvidu 확인",
                    openViduUrl,
                    e.getMessage(),
                    e);
        }
    }
}

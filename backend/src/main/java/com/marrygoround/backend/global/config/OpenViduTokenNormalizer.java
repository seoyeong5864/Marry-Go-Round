// OpenVidu가 발급한 토큰 URL을 브라우저용으로 최소만 보정한다 (전체 URL 불일치 시 joinRoom 401)
package com.marrygoround.backend.global.config;

import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class OpenViduTokenNormalizer {

    /**
     * OpenVidu는 토큰 전체 문자열(wsUrl + ?sessionId=…&token=…)로 joinRoom 을 검증한다.
     * /openvidu 를 붙이거나 base URL 을 바꾸면 "token not valid" (401) 이 난다.
     * 배포 시에는 ws→wss 만 바꾸고, 경로·쿼리는 OpenVidu 가 만든 그대로 둔다.
     */
    public String toBrowserToken(String rawToken) {
        if (!StringUtils.hasText(rawToken)) {
            return rawToken;
        }
        if (rawToken.regionMatches(true, 0, "ws://", 0, 5)) {
            return "wss://" + rawToken.substring(5);
        }
        return rawToken;
    }
}

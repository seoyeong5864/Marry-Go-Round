// OpenVidu가 발급한 토큰 URL을 브라우저·nginx(wss + /openvidu)에 맞게 변환한다
package com.marrygoround.backend.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class OpenViduTokenNormalizer {

    @Value("${openvidu.public-ws-url:}")
    private String publicWsUrl;

    /**
     * Docker 내부 OpenVidu는 ws://도메인?sessionId 형태로 토큰을 만들 수 있다.
     * 배포는 nginx 443 TLS + /openvidu 프록시이므로 wss://도메인/openvidu?... 로 맞춘다.
     */
    public String toBrowserToken(String rawToken) {
        if (!StringUtils.hasText(rawToken) || !StringUtils.hasText(publicWsUrl)) {
            return rawToken;
        }
        int queryIndex = rawToken.indexOf('?');
        if (queryIndex < 0) {
            return rawToken;
        }
        String base = publicWsUrl.trim().replaceAll("/$", "");
        return base + rawToken.substring(queryIndex);
    }
}

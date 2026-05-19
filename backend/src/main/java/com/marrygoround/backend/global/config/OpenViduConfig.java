package com.marrygoround.backend.global.config;

import io.openvidu.java.client.OpenVidu;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.util.StringUtils;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;
import java.security.cert.X509Certificate;

@Slf4j
@Configuration
public class OpenViduConfig {

    @Value("${openvidu.url}")
    private String openViduUrl;

    @Value("${openvidu.secret}")
    private String openViduSecret;

    @PostConstruct
    void validateOpenViduConfig() {
        if (!StringUtils.hasText(openViduSecret)) {
            throw new IllegalStateException(
                    "openvidu.secret(OPENVIDU_SECRET)이 비어 있습니다. /opt/marry-go-round/.env 를 확인하세요.");
        }
        if (!StringUtils.hasText(openViduUrl)) {
            throw new IllegalStateException("openvidu.url(OPENVIDU_URL)이 비어 있습니다.");
        }
        if (openViduUrl.trim().toLowerCase().startsWith("https://")
                && openViduUrl.contains("://openvidu:")
                && openViduUrl.contains(":443")) {
            log.warn(
                    "OPENVIDU_URL이 https://openvidu:443 입니다. OPENVIDU_HTTPS_PORT=443 배포에서는 "
                            + "컨테이너가 평문 HTTP만 제공하므로 http://openvidu:443 을 사용하세요.");
        }
    }

    /**
     * Docker 내부 openvidu-dev(4443)는 selfsigned HTTPS만 제공한다.
     * 브라우저용 TLS는 nginx 443 Let's Encrypt가 담당하므로, JVM→OpenVidu REST만 검증을 생략한다.
     */
    @Bean
    @Profile("!local")
    public OpenVidu openVidu() throws Exception {
        if (usesInternalOpenViduDev(openViduUrl)) {
            disableSslVerification();
        }
        return new OpenVidu(openViduUrl, openViduSecret);
    }

    @Bean
    @Profile("local")
    public OpenVidu openViduLocal() throws Exception {
        disableSslVerification();
        return new OpenVidu(openViduUrl, openViduSecret);
    }

    private boolean usesInternalOpenViduDev(String url) {
        if (url == null) {
            return false;
        }
        String normalized = url.toLowerCase();
        return normalized.contains("://openvidu:")
                || normalized.contains("://localhost:")
                || normalized.contains("://127.0.0.1:");
    }

    /**
     * 로컬 개발 전용: JVM 전체의 SSL 인증서 검증을 비활성화합니다.
     * self-signed 인증서를 사용하는 로컬 OpenVidu에 연결하기 위해 필요합니다.
     */
    private void disableSslVerification() throws Exception {
        TrustManager[] trustAllCerts = new TrustManager[]{
            new X509TrustManager() {
                public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
                public void checkClientTrusted(X509Certificate[] certs, String authType) {}
                public void checkServerTrusted(X509Certificate[] certs, String authType) {}
            }
        };

        SSLContext sslContext = SSLContext.getInstance("TLS");
        sslContext.init(null, trustAllCerts, new java.security.SecureRandom());
        SSLContext.setDefault(sslContext);
        HttpsURLConnection.setDefaultSSLSocketFactory(sslContext.getSocketFactory());
        HttpsURLConnection.setDefaultHostnameVerifier((hostname, session) -> true);
    }
}

package com.marrygoround.backend.global.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    /**
     * @param connectionFactory Spring Boot가 자동 설정하는 Redis 연결 팩토리
     * @return 문자열 키-값 직렬화가 적용된 RedisTemplate
     */
    @Primary
    @Bean
    public RedisTemplate<String, String> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, String> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        StringRedisSerializer stringSerializer = new StringRedisSerializer();

        // 일반 키-값 직렬화 설정
        template.setKeySerializer(stringSerializer);
        template.setValueSerializer(stringSerializer);

        // Hash 자료구조 직렬화 설정 (Hash 타입 사용 시에도 문자열로 저장)
        template.setHashKeySerializer(stringSerializer);
        template.setHashValueSerializer(stringSerializer);

        template.afterPropertiesSet();
        return template;
    }
}

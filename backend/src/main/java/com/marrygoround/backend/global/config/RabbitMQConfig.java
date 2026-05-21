// AI 매칭 비동기 메시징을 위한 RabbitMQ Exchange·Queue·Binding 설정
package com.marrygoround.backend.global.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE = "ai.events";
    public static final String RESULT_QUEUE = "backend.matching.result.q";
    public static final String ROUTING_KEY_REQUESTED = "matching.round.requested";
    public static final String ROUTING_KEY_COMPLETED = "matching.round.completed";
    public static final String ROUTING_KEY_FAILED = "matching.round.failed";
    public static final String ROUTING_KEY_IMAGE_TAG_REQUESTED = "image.tag.requested";
    public static final String ROUTING_KEY_IMAGE_TAG_DELETED = "image.tag.deleted";
    public static final String DLX = "ai.dlx";
    public static final String DLQ = "ai.matching.dlq";

    @Bean
    public TopicExchange aiEventsExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public TopicExchange deadLetterExchange() {
        return new TopicExchange(DLX, true, false);
    }

    @Bean
    public Queue matchingResultQueue() {
        return QueueBuilder.durable(RESULT_QUEUE)
                .deadLetterExchange(DLX)
                .deadLetterRoutingKey(DLQ)
                .build();
    }

    @Bean
    public Queue deadLetterQueue() {
        return QueueBuilder.durable(DLQ).build();
    }

    @Bean
    public Binding completedBinding() {
        return BindingBuilder.bind(matchingResultQueue())
                .to(aiEventsExchange())
                .with(ROUTING_KEY_COMPLETED);
    }

    @Bean
    public Binding failedBinding() {
        return BindingBuilder.bind(matchingResultQueue())
                .to(aiEventsExchange())
                .with(ROUTING_KEY_FAILED);
    }

    @Bean
    public Binding dlqBinding() {
        return BindingBuilder.bind(deadLetterQueue())
                .to(deadLetterExchange())
                .with(DLQ);
    }

    @Bean
    public MessageConverter messageConverter(ObjectMapper objectMapper) {
        return new Jackson2JsonMessageConverter(objectMapper);
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter messageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(messageConverter);
        // 메시지 유실 방지: 브로커가 큐에 라우팅 못 할 경우 예외 발생
        template.setMandatory(true);
        return template;
    }
}

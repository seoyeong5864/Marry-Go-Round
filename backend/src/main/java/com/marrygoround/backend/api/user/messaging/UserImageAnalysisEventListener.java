// 이미지 저장·삭제 이벤트를 수신해 트랜잭션 커밋 후 RabbitMQ 메시지를 발행하는 이벤트 리스너
package com.marrygoround.backend.api.user.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserImageAnalysisEventListener {

    private final UserImageAnalysisPublisher publisher;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleImagesSaved(UserImagesSavedEvent event) {
        for (UserImagesSavedEvent.SavedImage image : event.images()) {
            try {
                publisher.publishRequested(event.userId(), image.imageId(), image.imageUrl(), event.source());
            } catch (AmqpException e) {
                log.error("[ImageTag] failed to publish requested userId={} imageId={} source={}",
                        event.userId(), image.imageId(), event.source(), e);
            }
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleImageDeleted(UserImageDeletedEvent event) {
        try {
            publisher.publishDeleted(event.userId(), event.imageId());
        } catch (AmqpException e) {
            log.error("[ImageTag] failed to publish deleted userId={} imageId={}",
                    event.userId(), event.imageId(), e);
        }
    }
}

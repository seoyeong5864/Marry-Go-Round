// 채팅 WebSocket STOMP 메시지 핸들러 컨트롤러
package com.marrygoround.backend.api.chat.controller;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.service.ChatService;
import com.marrygoround.backend.global.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Slf4j
@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chatrooms/{chatRoomId}/messages")
    public void sendMessage(
            @DestinationVariable UUID chatRoomId,
            @Payload ChatMessageRequestDto request,
            Principal principal
    ) {
        log.info("[WS] sendMessage 진입");
        log.info("[WS] chatRoomId={}", chatRoomId);
        log.info("[WS] content={}", request.getContent());
        log.info("[WS] clientMessageId={}", request.getClientMessageId());
        log.info("[WS] principal={}", principal);

        if (principal == null) {
            log.error("[WS] principal is null");
            throw new IllegalArgumentException("인증 정보가 없습니다.");
        }

        Authentication authentication = (Authentication) principal;
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        UUID senderId = userDetails.getUserId();

        log.info("[WS] senderId={}", senderId);

        ChatMessageResponseDto response = chatService.sendMessage(senderId, chatRoomId, request);

        log.info("[WS] DB 저장 완료 messageId={}", response.getMessageId());

        messagingTemplate.convertAndSend("/sub/chat/room/" + chatRoomId, response);

        log.info("[WS] 브로드캐스트 완료");
    }
}

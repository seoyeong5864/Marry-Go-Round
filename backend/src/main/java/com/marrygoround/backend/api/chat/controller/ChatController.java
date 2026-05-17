// 채팅 메시지 송수신 WebSocket 컨트롤러
package com.marrygoround.backend.api.chat.controller;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat/message")
    public void sendMessage(ChatMessageRequestDto request, Principal principal) {
        UUID senderId = UUID.fromString(principal.getName());
        ChatMessageResponseDto response = chatService.sendMessage(senderId, request);
        messagingTemplate.convertAndSend("/sub/chat/room/" + request.getChatRoomId(), response);
    }
}

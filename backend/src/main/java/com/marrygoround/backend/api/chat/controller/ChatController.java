// 채팅 메시지 송수신 WebSocket 컨트롤러
package com.marrygoround.backend.api.chat.controller;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageListResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.service.ChatService;
import com.marrygoround.backend.api.chat.dto.response.ChatReadResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomListResponseDto;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;


import java.security.Principal;
import java.util.UUID;

@Controller
@RequestMapping("/api/chat")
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

    @GetMapping("/rooms")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatRoomListResponseDto>> getChatRooms(
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatRoomListResponseDto response = chatService.getChatRooms(userDetails.getUserId(), cursor, size);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @GetMapping("/rooms/{roomId}/messages")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatMessageListResponseDto>> getMessages(
            @PathVariable UUID roomId,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "30") int size,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatMessageListResponseDto response = chatService.getMessages(userDetails.getUserId(), roomId, cursor, size);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @PatchMapping("/rooms/{roomId}/read")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatReadResponseDto>> readMessages(
            @PathVariable UUID roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatReadResponseDto response = chatService.readMessages(userDetails.getUserId(), roomId);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    // TODO: 테스트용 API - 프론트 WebSocket 연동 완료 후 삭제
    @PostMapping("/messages")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatMessageResponseDto>> sendMessageRest(
            @RequestBody ChatMessageRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatMessageResponseDto response = chatService.sendMessage(userDetails.getUserId(), request);
        messagingTemplate.convertAndSend("/sub/chat/room/" + request.getChatRoomId(), response);
        return ResponseEntity.ok(CommonResponse.success(response));
    }
}

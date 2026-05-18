// 채팅 메시지 송수신 WebSocket 컨트롤러
package com.marrygoround.backend.api.chat.controller;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.request.ChatRoomCreateRequestDto;
import com.marrygoround.backend.api.chat.service.ChatRoomCreationService;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageListResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.service.ChatService;
import com.marrygoround.backend.api.chat.dto.response.ChatReadResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomListResponseDto;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;
import java.util.UUID;

@Controller
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final ChatRoomCreationService chatRoomCreationService;
    private final SimpMessagingTemplate messagingTemplate;

    // WebSocket 메시지 핸들러
    @MessageMapping("/chat/message")
    public void sendMessage(ChatMessageRequestDto request, Principal principal) {
        UUID senderId = UUID.fromString(principal.getName());
        ChatMessageResponseDto response = chatService.sendMessage(senderId, request);
        messagingTemplate.convertAndSend("/sub/chat/room/" + request.getChatRoomId(), response);
    }

    @Operation(summary = "채팅방 목록 조회", description = "로그인한 사용자의 채팅방 목록을 커서 기반 페이지네이션으로 조회합니다.")
    @GetMapping("/chat-rooms")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatRoomListResponseDto>> getChatRooms(
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatRoomListResponseDto response = chatService.getChatRooms(userDetails.getUserId(), cursor, size);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @Operation(summary = "채팅 메시지 목록 조회", description = "채팅방의 메시지 목록을 커서 기반 페이지네이션으로 조회합니다.")
    @GetMapping("/chat-rooms/{chatRoomId}/messages")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatMessageListResponseDto>> getMessages(
            @PathVariable UUID chatRoomId,
            @RequestParam(required = false) String cursor,
            @RequestParam(defaultValue = "30") int size,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatMessageListResponseDto response = chatService.getMessages(userDetails.getUserId(), chatRoomId, cursor,
                size);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @Operation(summary = "채팅 메시지 읽음 처리", description = "채팅방의 안 읽은 메시지를 읽음 처리합니다.")
    @PatchMapping("/chat-rooms/{chatRoomId}/read")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatReadResponseDto>> readMessages(
            @PathVariable UUID chatRoomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatReadResponseDto response = chatService.readMessages(userDetails.getUserId(), chatRoomId);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    // TODO: 테스트용 API - 채팅방 직접 생성 (삭제 예정)
    @Operation(summary = "[테스트] 채팅방 직접 생성", description = "테스트용 API입니다. 삭제 예정.")
    @PostMapping("/chat-rooms")
    @ResponseBody
    public ResponseEntity<CommonResponse<Map<String, UUID>>> createChatRoom(@RequestBody ChatRoomCreateRequestDto request) {
        UUID chatRoomId = chatRoomCreationService.createRoom(request.getSessionId(), request.getUserAId(), request.getUserBId());
        return ResponseEntity.ok(CommonResponse.success(Map.of("chatRoomId", chatRoomId)));
    }

    // TODO: 테스트용 API - 프론트 WebSocket 연동 완료 후 삭제
    @Operation(summary = "[테스트] 채팅 메시지 전송 (REST)", description = "테스트용 REST API입니다. WebSocket 연동 완료 후 삭제 예정.")
    @PostMapping("/chat-rooms/{chatRoomId}/messages")
    @ResponseBody
    public ResponseEntity<CommonResponse<ChatMessageResponseDto>> sendMessageRest(
            @RequestBody ChatMessageRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        ChatMessageResponseDto response = chatService.sendMessage(userDetails.getUserId(), request);
        messagingTemplate.convertAndSend("/sub/chat/room/" + request.getChatRoomId(), response);
        return ResponseEntity.ok(CommonResponse.success(response));
    }
}

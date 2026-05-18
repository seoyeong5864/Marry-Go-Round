// 신고 접수 비즈니스 로직 인터페이스
package com.marrygoround.backend.api.report.service;

import com.marrygoround.backend.api.report.dto.request.ReportRequestDto;
import com.marrygoround.backend.api.report.dto.response.ReportResponseDto;

import java.util.UUID;

public interface ReportService {

    ReportResponseDto submitReport(UUID sessionId, UUID reporterId, ReportRequestDto request);
}

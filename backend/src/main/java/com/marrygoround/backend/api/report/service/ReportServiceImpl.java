// 신고 접수 서비스 구현체
package com.marrygoround.backend.api.report.service;

import com.marrygoround.backend.api.report.dto.request.ReportRequestDto;
import com.marrygoround.backend.api.report.dto.response.ReportResponseDto;
import com.marrygoround.backend.api.report.entity.Report;
import com.marrygoround.backend.api.report.repository.ReportKickRedisRepository;
import com.marrygoround.backend.api.report.repository.ReportRepository;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final ReportRepository reportRepository;
    private final ReportKickRedisRepository reportKickRedisRepository;

    @Override
    @Transactional
    public ReportResponseDto submitReport(UUID sessionId, UUID reporterId, ReportRequestDto request) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        if (!session.isRoundInProgressAt(now)) {
            throw new GlobalException(ResultCode.REPORT_NOT_IN_ROUND);
        }

        participantRepository.findBySessionIdAndUserId(sessionId, reporterId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        UUID reportedId = request.getReportedUserId();
        participantRepository.findBySessionIdAndUserId(sessionId, reportedId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        int currentRound = session.calculateCurrentRound(now);

        if (reportRepository.existsBySessionIdAndReporterIdAndRoundNumber(sessionId, reporterId, currentRound)) {
            throw new GlobalException(ResultCode.REPORT_ALREADY_SUBMITTED);
        }

        Report report = Report.builder()
                .sessionId(sessionId)
                .reporterId(reporterId)
                .reportedId(reportedId)
                .roundNumber(currentRound)
                .reason(request.getReason())
                .build();
        Report saved = reportRepository.save(report);

        LocalDateTime waitUntil = session.getKickedWaitUntil(currentRound);
        Duration ttl = Duration.between(now, waitUntil);

        reportKickRedisRepository.kick(sessionId, reporterId, currentRound, ttl);
        reportKickRedisRepository.kick(sessionId, reportedId, currentRound, ttl);

        return ReportResponseDto.builder()
                .reportId(saved.getId())
                .message("신고가 접수되었습니다.")
                .waitUntil(waitUntil)
                .build();
    }
}

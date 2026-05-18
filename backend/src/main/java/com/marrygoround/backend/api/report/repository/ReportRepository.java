// 신고 엔티티 JPA Repository
package com.marrygoround.backend.api.report.repository;

import com.marrygoround.backend.api.report.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ReportRepository extends JpaRepository<Report, UUID> {

    boolean existsBySessionIdAndReporterIdAndRoundNumber(UUID sessionId, UUID reporterId, int roundNumber);
}

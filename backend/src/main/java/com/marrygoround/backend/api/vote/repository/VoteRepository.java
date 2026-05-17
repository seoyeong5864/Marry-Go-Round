// 투표 데이터 조회 및 저장을 위한 Repository
package com.marrygoround.backend.api.vote.repository;

import com.marrygoround.backend.api.vote.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface VoteRepository extends JpaRepository<Vote, UUID> {

    boolean existsBySessionIdAndFromUserId(UUID sessionId, UUID fromUserId);
}

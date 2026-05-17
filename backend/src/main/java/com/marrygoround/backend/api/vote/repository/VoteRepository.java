// 투표 데이터 조회 및 저장을 위한 Repository
package com.marrygoround.backend.api.vote.repository;

import com.marrygoround.backend.api.vote.entity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface VoteRepository extends JpaRepository<Vote, UUID> {

    boolean existsBySessionIdAndFromUserId(UUID sessionId, UUID fromUserId);

    // 같은 세션에서 서로를 선택한 쌍 조회 (fromUserId < toUserId 조건으로 중복 쌍 제거)
    @Query("SELECT v FROM Vote v WHERE v.sessionId = :sessionId AND v.fromUserId < v.toUserId AND EXISTS (SELECT v2 FROM Vote v2 WHERE v2.sessionId = :sessionId AND v2.fromUserId = v.toUserId AND v2.toUserId = v.fromUserId)")
    List<Vote> findMutualVotesBySessionId(@Param("sessionId") UUID sessionId);
}

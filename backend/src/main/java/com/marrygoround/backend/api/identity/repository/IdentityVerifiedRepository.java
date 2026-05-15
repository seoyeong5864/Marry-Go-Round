// 신분증 인증 완료 상태 조회 및 관리를 위한 Repository
package com.marrygoround.backend.api.identity.repository;

import com.marrygoround.backend.api.identity.entity.IdentityVerified;
import org.springframework.data.repository.CrudRepository;

public interface IdentityVerifiedRepository extends CrudRepository<IdentityVerified, String> {
}

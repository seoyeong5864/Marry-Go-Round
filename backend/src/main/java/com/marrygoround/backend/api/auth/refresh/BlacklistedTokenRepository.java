package com.marrygoround.backend.api.auth.refresh;

import org.springframework.data.repository.CrudRepository;

public interface BlacklistedTokenRepository extends CrudRepository<BlacklistedToken, String> {
}

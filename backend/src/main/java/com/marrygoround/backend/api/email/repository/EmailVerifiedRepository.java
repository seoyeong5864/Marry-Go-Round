package com.marrygoround.backend.api.email.repository;

import com.marrygoround.backend.api.email.entity.EmailVerified;
import org.springframework.data.repository.CrudRepository;

public interface EmailVerifiedRepository extends CrudRepository<EmailVerified, String> {
}

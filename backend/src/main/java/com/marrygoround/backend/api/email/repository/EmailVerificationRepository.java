package com.marrygoround.backend.api.email.repository;

import com.marrygoround.backend.api.email.entity.EmailVerification;
import org.springframework.data.repository.CrudRepository;

public interface EmailVerificationRepository extends CrudRepository<EmailVerification, String> {
}

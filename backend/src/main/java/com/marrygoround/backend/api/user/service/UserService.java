package com.marrygoround.backend.api.user.service;

import java.util.Map;

public interface UserService {

    Map<String, Object> checkDuplicate(String type, String value);
}

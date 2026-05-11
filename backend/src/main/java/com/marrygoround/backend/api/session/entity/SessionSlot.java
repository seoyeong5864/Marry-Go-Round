package com.marrygoround.backend.api.session.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@RequiredArgsConstructor
public enum SessionSlot {

    FIVE_PM(17),
    SEVEN_PM(19);

    private final int hour;

    public LocalDateTime toScheduledAt(LocalDate date) {
        return date.atTime(hour, 0, 0);
    }
}

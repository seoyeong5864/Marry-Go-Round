package com.marrygoround.backend.api.round.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class RoundPairingInfo {

    private String partnerId;
    private String openViduSessionId;
}

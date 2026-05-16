// S3 업로드 결과 (URL, S3 key)
package com.marrygoround.backend.global.s3;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class S3UploadResult {

    private final String url;
    private final String key;
}

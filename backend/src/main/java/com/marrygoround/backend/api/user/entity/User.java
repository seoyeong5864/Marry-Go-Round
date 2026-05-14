package com.marrygoround.backend.api.user.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@SuperBuilder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class User extends BaseEntity {

    @Column(nullable = false, length = 100, unique = true)
    private String email;

    @Column(nullable = false, length = 50, unique = true)
    private String nickname;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 20)
    private String name;

    @Column(nullable = false)
    private LocalDate birth;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(name = "available_time", nullable = false, length = 20)
    private AvailableTime availableTime;

    @Column(length = 4)
    private String mbti;

    @Column(name = "preferred_region1", length = 10)
    private String preferredRegion1;

    @Column(name = "preferred_region2", length = 10)
    private String preferredRegion2;

    @Column(name = "preferred_region3", length = 10)
    private String preferredRegion3;

    @Column(columnDefinition = "TEXT")
    private String bio;

    private Integer height;

    private Integer weight;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Drinking drinking;

    private Boolean smoking;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Religion religion;

    @Column(length = 50)
    private String company;

    @Column(name = "job_category", length = 50)
    private String jobCategory;

    @Column(length = 50)
    private String university;

    @Builder.Default
    @Column(name = "employment_verified", nullable = false)
    private Boolean employmentVerified = false;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserStatus status = UserStatus.ACTIVE;

    public void updateProfile(String nickname, AvailableTime availableTime, String mbti,
                              String preferredRegion1, String preferredRegion2, String preferredRegion3,
                              String bio, Integer height, Integer weight, Drinking drinking,
                              Boolean smoking, Religion religion, String company,
                              String jobCategory, String university) {
        if (nickname != null) this.nickname = nickname;
        if (availableTime != null) this.availableTime = availableTime;
        if (mbti != null) this.mbti = mbti;
        if (preferredRegion1 != null) this.preferredRegion1 = preferredRegion1;
        if (preferredRegion2 != null) this.preferredRegion2 = preferredRegion2;
        if (preferredRegion3 != null) this.preferredRegion3 = preferredRegion3;
        if (bio != null) this.bio = bio;
        if (height != null) this.height = height;
        if (weight != null) this.weight = weight;
        if (drinking != null) this.drinking = drinking;
        if (smoking != null) this.smoking = smoking;
        if (religion != null) this.religion = religion;
        if (company != null) this.company = company;
        if (jobCategory != null) this.jobCategory = jobCategory;
        if (university != null) this.university = university;
    }
}

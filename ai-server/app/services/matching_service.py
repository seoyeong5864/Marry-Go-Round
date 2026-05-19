# 남4·여4 그룹 구성 휴리스틱 (태그 Jaccard, ai-matching-api-spec.md §6.2 반영)
from __future__ import annotations

from uuid import UUID

from app.domain.tag_taxonomy import PARENT_CATEGORIES as CATEGORIES


def jaccard(a: set[str], b: set[str]) -> float:
    if not a and not b:
        return 1.0
    union = a | b
    if not union:
        return 0.0
    return len(a & b) / len(union)


def _avg_pairwise_score(people: list[UUID], tags: dict[UUID, set[str]]) -> float:
    if len(people) < 2:
        return 0.0
    total = 0.0
    n = 0
    for i in range(len(people)):
        for j in range(i + 1, len(people)):
            total += jaccard(tags[people[i]], tags[people[j]])
            n += 1
    return total / n if n else 0.0


def _male_female_score(m4: list[UUID], f4: list[UUID], tags: dict[UUID, set[str]]) -> float:
    s = _avg_pairwise_score(m4 + f4, tags)
    for m in m4:
        for f in f4:
            s += jaccard(tags[m], tags[f])
    return s


def _greedy_pick_four(
    pool: list[UUID],
    tags: dict[UUID, set[str]],
    *,
    ref: list[UUID] | None,
) -> list[UUID]:
    if len(pool) < 4:
        return []
    if ref is None:
        seed = max(pool, key=lambda u: len(tags[u]))
    else:
        seed = max(pool, key=lambda u: sum(jaccard(tags[u], tags[r]) for r in ref) / max(len(ref), 1))
    chosen = [seed]
    rest = [u for u in pool if u != seed]
    while len(chosen) < 4 and rest:
        best_u = None
        best_sc = -1.0
        for cand in rest:
            sc = sum(jaccard(tags[cand], tags[x]) for x in chosen) / len(chosen)
            if ref:
                sc += sum(jaccard(tags[cand], tags[r]) for r in ref) / max(len(ref), 1)
            if sc > best_sc:
                best_sc = sc
                best_u = cand
        if best_u is None:
            break
        chosen.append(best_u)
        rest.remove(best_u)
    return chosen


def debug_tags_for_group(user_ids: list[UUID], tags: dict[UUID, set[str]], *, limit: int = 10) -> list[str]:
    freq: dict[str, int] = {}
    for uid in user_ids:
        for t in tags.get(uid, ()):
            freq[t] = freq.get(t, 0) + 1
    ordered = sorted(CATEGORIES, key=lambda c: (-freq.get(c, 0), c))
    out = [c for c in ordered if freq.get(c, 0) > 0]
    return out[:limit]


def build_groups_greedy(
    males: list[UUID],
    females: list[UUID],
    tags: dict[UUID, set[str]],
) -> tuple[list[tuple[list[UUID], list[str]]], list[UUID]]:
    """남·여 각각 COMPLETED 태그가 있는 신청자만 입력. 반환 (groups, leftovers_unmatched)."""
    m_pool = list(males)
    f_pool = list(females)
    groups: list[tuple[list[UUID], list[str]]] = []
    while len(m_pool) >= 4 and len(f_pool) >= 4:
        m4 = _greedy_pick_four(m_pool, tags, ref=None)
        f4 = _greedy_pick_four(f_pool, tags, ref=m4)
        if len(m4) < 4 or len(f4) < 4:
            break
        user_ids = m4 + f4
        dbg = debug_tags_for_group(user_ids, tags)
        groups.append((user_ids, dbg))
        for u in m4:
            m_pool.remove(u)
        for u in f4:
            f_pool.remove(u)
    unmatched_extra = m_pool + f_pool
    return groups, unmatched_extra

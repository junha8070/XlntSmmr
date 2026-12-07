
```
val total = Duration.between(근무 시작 시각, 근무 끝난 시각).toMinutes()
    val worked = total - 휴게시간   // ① 휴게를 먼저 뺌
    if (worked < 0) {
        return 0     // 휴게가 근무보다 길게 잘못 들어와도 음수안되게 처리
    }
    return worked
```

위 코드를 아래로 줄일 수 있다.

```
val total = Duration.between(근무 시작 시각, 근무 끝난 시각).toMinutes()
return (total - 휴게시간).coerceAtLeast(0) 
```

아래 코드가 coerceAtLeast 함수 하나로 생략이 되는것이었다.

	if (worked < 0) {
        return 0     // 휴게가 근무보다 길게 잘못 들어와도 음수안되게 처리
    }


그래서 coerce~함수가 뭔지 궁금해서 알아보았다.
![[스크린샷 2026-12-07 오후 7.39.55.png]]

coerce 라는 단어의 이미는 '강요하다'라는 의미가 있다.

![[스크린샷 2026-12-07 오후 7.41.15.png]]

코틀린 공식 문서를 보면 coerce로 시작하는 함수가 총 3가지 있다

| 함수                  | 뜻         | 막는 쪽    |
| ------------------- | --------- | ------- |
| `coerceAtLeast(최소)` | 적어도 이만큼은  | 아래 (바닥) |
| `coerceAtMost(최대)`  | 많아야 이만큼까지 | 위 (천장)  |
| `coerceIn(최소, 최대)`  | 이 범위 안에서만 | 위아래 둘 다 |
세 함수를 요약하면 위처럼 정리할 수 있다.

활용방법은 아래와 같다

- coerceAtLeast
	- -10.coerceAtLeast(0)   // 0   (0보다 작아서 0으로 올림)  
	- 5.coerceAtLeast(0)     // 5   (그대로)

- coerceAtMost
	- 52.coerceAtMost(40)    // 40  (40보다 커서 40으로 내림)
	- 18.coerceAtMost(40)    // 18  (그대로)

- coerceIn
	- -10.coerceIn(0, 180)   // 0
	- 50.coerceIn(0, 180)    // 50
	- 200.coerceIn(0, 180)   // 180

Java 에서는 아래 처럼 썼었다
	Math.max(value, 0)                      // coerceAtLeast(0)
	Math.min(value, 40)                     // coerceAtMost(40)
	Math.min(Math.max(value, 0), 180)       // coerceIn(0, 180)

java보다 가독성이 훨씬 좋아보인다.

import type { Question } from "../lib/types";

export const QUESTION_POOL: Question[] = [
  {
    id: 1,
    tag: "os",
    prompt: "다음 중 데드락(Deadlock) 발생 4대 필요조건에 해당하지 않는 것은?",
    options: [
      "상호배제 (Mutual Exclusion)",
      "점유와 대기 (Hold and Wait)",
      "우선순위 역전 (Priority Inversion)",
      "순환 대기 (Circular Wait)",
    ],
    correct: 2,
    explain:
      "데드락 4대 조건은 상호배제, 점유와 대기, 비선점(Non-preemption), 순환대기예요. 우선순위 역전은 스케줄링에서 발생하는 별개의 문제로, 데드락 조건이 아니에요.",
  },
  {
    id: 2,
    tag: "os",
    prompt: "프로세스와 스레드에 대한 설명 중 옳지 않은 것은?",
    options: [
      "프로세스는 독립된 메모리 공간을 갖는다",
      "스레드는 프로세스 내에서 스택을 공유한다",
      "같은 프로세스의 스레드는 힙 영역을 공유한다",
      "컨텍스트 스위칭 비용은 스레드가 프로세스보다 작다",
    ],
    correct: 1,
    explain:
      "스레드는 스택은 각자 독립적으로 갖고 힙·코드·데이터 영역만 공유해요. '스택을 공유한다'는 설명이 틀렸어요.",
  },
  {
    id: 3,
    tag: "net",
    prompt: "TCP 3-way handshake의 두 번째 단계에서 서버가 클라이언트로 보내는 플래그 조합은?",
    options: ["SYN", "SYN + ACK", "ACK", "FIN + ACK"],
    correct: 1,
    explain:
      "1단계 SYN(클라이언트→서버) → 2단계 SYN+ACK(서버→클라이언트) → 3단계 ACK(클라이언트→서버) 순서로 연결이 수립돼요.",
  },
  {
    id: 4,
    tag: "net",
    prompt: "HTTP 상태 코드 중 4xx 대의 의미로 올바른 것은?",
    options: ["서버 오류", "클라이언트 요청 오류", "리다이렉션", "요청 성공"],
    correct: 1,
    explain:
      "4xx는 클라이언트 측 요청에 문제가 있을 때 반환돼요. 5xx는 서버 오류, 3xx는 리다이렉션, 2xx는 성공을 의미해요.",
  },
  {
    id: 5,
    tag: "algo",
    prompt: "정렬된 배열에서 두 원소 합이 target이 되는 쌍을 찾는 문제에 가장 적합한 접근은?",
    options: ["백트래킹", "다이나믹 프로그래밍", "투 포인터", "제로-트리거"],
    correct: 2,
    explain:
      "정렬된 배열이라는 조건이 핵심 신호예요. 양끝에서 포인터를 좁혀가는 투 포인터로 O(n)에 풀 수 있어요.",
  },
  {
    id: 6,
    tag: "algo",
    prompt: "다음 중 평균 시간복잡도가 O(n log n)이 아닌 정렬 알고리즘은?",
    options: ["병합 정렬", "퀵 정렬 (평균)", "힙 정렬", "버블 정렬"],
    correct: 3,
    explain:
      "버블 정렬의 평균·최악 시간복잡도는 O(n²)이에요. 병합·힙 정렬은 항상 O(n log n), 퀵 정렬은 평균적으로 O(n log n)이에요.",
  },
  {
    id: 7,
    tag: "db",
    prompt: "트랜잭션의 ACID 특성에 해당하지 않는 것은?",
    options: ["원자성 (Atomicity)", "일관성 (Consistency)", "독립성 (Isolation)", "정규성 (Normalization)"],
    correct: 3,
    explain:
      "ACID는 원자성·일관성·격리성(Isolation)·지속성(Durability)의 약자예요. 정규화는 스키마 설계 기법이라 트랜잭션 특성이 아니에요.",
  },
  {
    id: 8,
    tag: "db",
    prompt: "인덱스(Index)를 사용할 때의 트레이드오프로 옳은 것은?",
    options: [
      "읽기 성능은 향상되지만 쓰기·삽입 성능이 저하될 수 있다",
      "쓰기 성능만 향상된다",
      "읽기와 쓰기 성능이 항상 함께 향상된다",
      "저장 공간을 항상 절약한다",
    ],
    correct: 0,
    explain:
      "인덱스는 조회 속도를 높이지만, 삽입·수정·삭제 시 인덱스도 함께 갱신해야 해서 쓰기 성능이 저하될 수 있고 추가 저장 공간도 필요해요.",
  },
  {
    id: 9,
    tag: "ds",
    prompt: "해시테이블에서 충돌(Collision)을 해결하는 방법이 아닌 것은?",
    options: ["체이닝 (Chaining)", "개방 주소법 (Open Addressing)", "이중 해싱 (Double Hashing)", "이진 탐색 (Binary Search)"],
    correct: 3,
    explain:
      "이진 탐색은 정렬된 배열에서 값을 찾는 알고리즘으로 해시 충돌 해결과는 무관해요. 체이닝, 개방 주소법, 이중 해싱이 대표적인 충돌 해결 기법이에요.",
  },
  {
    id: 10,
    tag: "ds",
    prompt: "배열(Array)과 연결 리스트(Linked List)에 대한 설명으로 옳은 것은?",
    options: [
      "배열은 임의 접근(Random Access)이 O(1)이다",
      "연결 리스트는 임의 접근이 O(1)이다",
      "배열은 삽입·삭제가 항상 O(1)이다",
      "연결 리스트는 메모리를 연속적으로 사용한다",
    ],
    correct: 0,
    explain:
      "배열은 인덱스로 바로 접근할 수 있어 임의 접근이 O(1)이에요. 연결 리스트는 순차 접근만 가능해 임의 접근에 O(n)이 걸리고, 메모리도 비연속적으로 할당돼요.",
  },
];

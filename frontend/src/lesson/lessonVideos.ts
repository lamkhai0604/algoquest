/** A narrated lesson video served from /lesson-videos/ (D-099). */
export interface LessonVideoSource {
  /** Path of the MP4 file under the frontend's public folder. */
  src: string;
  /** Still frame shown before playback starts. */
  poster: string;
  /** BCP 47 tag of the narration. */
  lang: string;
  /** Language of the burnt-in subtitles; defaults to the narration language. */
  subtitles?: "vi" | "en";
  /** Length shown next to the title, in minutes and seconds. */
  duration: string;
}

const VIDEOS: Record<number, LessonVideoSource> = {
  // Level 1, Big-O and Basics
  1: {
    src: "/lesson-videos/level1-big-o-and-basics.vi.mp4",
    poster: "/lesson-videos/level1-big-o-and-basics.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:21",
  },
  // Level 2, Arrays and Strings
  2: {
    src: "/lesson-videos/level2-arrays-and-strings.vi.mp4",
    poster: "/lesson-videos/level2-arrays-and-strings.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:49",
  },
  // Level 3, Hashing
  3: {
    src: "/lesson-videos/level3-hashing.vi.mp4",
    poster: "/lesson-videos/level3-hashing.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:42",
  },
  // Level 4, Sorting Fundamentals
  4: {
    src: "/lesson-videos/level4-sorting-fundamentals.vi.mp4",
    poster: "/lesson-videos/level4-sorting-fundamentals.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:42",
  },
  // Level 5, Linked Lists
  5: {
    src: "/lesson-videos/level5-linked-lists.vi.mp4",
    poster: "/lesson-videos/level5-linked-lists.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:28",
  },
  // Level 6, Stack, Queue, Deque
  6: {
    src: "/lesson-videos/level6-stack-queue-deque.vi.mp4",
    poster: "/lesson-videos/level6-stack-queue-deque.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:35",
  },
  // Level 7, Recursion, Divide and Conquer
  7: {
    src: "/lesson-videos/level7-recursion-divide-and-conquer.vi.mp4",
    poster: "/lesson-videos/level7-recursion-divide-and-conquer.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:43",
  },
  // Level 8, Trees and BST
  8: {
    src: "/lesson-videos/level8-trees-and-bst.vi.mp4",
    poster: "/lesson-videos/level8-trees-and-bst.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:31",
  },
  // Level 9, Heap, Priority Queue
  9: {
    src: "/lesson-videos/level9-heap-priority-queue.vi.mp4",
    poster: "/lesson-videos/level9-heap-priority-queue.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:45",
  },
  // Level 10, Graph Fundamentals
  10: {
    src: "/lesson-videos/level10-graph-fundamentals.vi.mp4",
    poster: "/lesson-videos/level10-graph-fundamentals.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:57",
  },
  // Level 11, Bit Manipulation and Math
  11: {
    src: "/lesson-videos/level11-bit-manipulation-and-math.vi.mp4",
    poster: "/lesson-videos/level11-bit-manipulation-and-math.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:08",
  },
  // Level 12, Two Pointers
  12: {
    src: "/lesson-videos/level12-two-pointers.vi.mp4",
    poster: "/lesson-videos/level12-two-pointers.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:30",
  },
  // Level 13, Sliding Window
  13: {
    src: "/lesson-videos/level13-sliding-window.vi.mp4",
    poster: "/lesson-videos/level13-sliding-window.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:32",
  },
  // Level 14, Prefix Sum
  14: {
    src: "/lesson-videos/level14-prefix-sum.vi.mp4",
    poster: "/lesson-videos/level14-prefix-sum.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:42",
  },
  // Level 15, Binary Search (algorithm track pilot)
  15: {
    src: "/lesson-videos/level15-binary-search.vi.mp4",
    poster: "/lesson-videos/level15-binary-search.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:02",
  },
  // Level 16, Fast and Slow Pointers
  16: {
    src: "/lesson-videos/level16-fast-and-slow-pointers.vi.mp4",
    poster: "/lesson-videos/level16-fast-and-slow-pointers.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:33",
  },
  // Level 17, Monotonic Stack
  17: {
    src: "/lesson-videos/level17-monotonic-stack.vi.mp4",
    poster: "/lesson-videos/level17-monotonic-stack.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:53",
  },
  // Level 18, DFS and BFS Patterns
  18: {
    src: "/lesson-videos/level18-dfs-and-bfs-patterns.vi.mp4",
    poster: "/lesson-videos/level18-dfs-and-bfs-patterns.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:04",
  },
  // Level 19, Backtracking
  19: {
    src: "/lesson-videos/level19-backtracking.vi.mp4",
    poster: "/lesson-videos/level19-backtracking.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:51",
  },
  // Level 20, Greedy and Intervals
  20: {
    src: "/lesson-videos/level20-greedy-and-intervals.vi.mp4",
    poster: "/lesson-videos/level20-greedy-and-intervals.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:00",
  },
  // Level 21, Dynamic Programming Fundamentals
  21: {
    src: "/lesson-videos/level21-dynamic-programming-fundamentals.vi.mp4",
    poster: "/lesson-videos/level21-dynamic-programming-fundamentals.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:56",
  },
  // Level 23, 1D and 2D Dynamic Programming
  23: {
    src: "/lesson-videos/level23-dynamic-programming-1d-and-2d.vi.mp4",
    poster: "/lesson-videos/level23-dynamic-programming-1d-and-2d.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:05",
  },
  // Level 24, Graph and Grid Problem Solving
  24: {
    src: "/lesson-videos/level24-graph-and-grid-problems.vi.mp4",
    poster: "/lesson-videos/level24-graph-and-grid-problems.webp",
    lang: "vi",
    subtitles: "en",
    duration: "6:14",
  },
  // Level 25, Shortest Path and Topological Sort
  25: {
    src: "/lesson-videos/level25-shortest-path-and-topological-sort.vi.mp4",
    poster: "/lesson-videos/level25-shortest-path-and-topological-sort.webp",
    lang: "vi",
    subtitles: "en",
    duration: "6:22",
  },
  // Level 26, Tries
  26: {
    src: "/lesson-videos/level26-tries.vi.mp4",
    poster: "/lesson-videos/level26-tries.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:02",
  },
  // SD 1, How a Request Travels
  28: {
    src: "/lesson-videos/sd1-how-a-request-travels.vi.mp4",
    poster: "/lesson-videos/sd1-how-a-request-travels.webp",
    lang: "vi",
    duration: "3:58",
  },
  // SD 2, Scaling Out and Load Balancing
  29: {
    src: "/lesson-videos/sd2-scaling-out-and-load-balancing.vi.mp4",
    poster: "/lesson-videos/sd2-scaling-out-and-load-balancing.webp",
    lang: "vi",
    duration: "2:51",
  },
  // SD 3, Caching and CDNs
  30: {
    src: "/lesson-videos/sd3-caching-and-cdns.vi.mp4",
    poster: "/lesson-videos/sd3-caching-and-cdns.webp",
    lang: "vi",
    duration: "3:09",
  },
  // SD 4, Databases, Indexes and Concurrent Writes
  31: {
    src: "/lesson-videos/sd4-databases-indexes-and-concurrent-writes.vi.mp4",
    poster: "/lesson-videos/sd4-databases-indexes-and-concurrent-writes.webp",
    lang: "vi",
    duration: "3:29",
  },
  // SD 5, APIs and Service Boundaries
  32: {
    src: "/lesson-videos/sd5-apis-and-service-boundaries.vi.mp4",
    poster: "/lesson-videos/sd5-apis-and-service-boundaries.webp",
    lang: "vi",
    duration: "3:54",
  },
  // SD 6, Replication, Backup and Recovery
  33: {
    src: "/lesson-videos/sd6-replication-backup-and-recovery.vi.mp4",
    poster: "/lesson-videos/sd6-replication-backup-and-recovery.webp",
    lang: "vi",
    duration: "3:24",
  },
  // SD 7, Queues and Asynchronous Work
  34: {
    src: "/lesson-videos/sd7-queues-and-asynchronous-work.vi.mp4",
    poster: "/lesson-videos/sd7-queues-and-asynchronous-work.webp",
    lang: "vi",
    duration: "3:47",
  },
  // SD 8, Partitioning and Consistent Hashing
  35: {
    src: "/lesson-videos/sd8-partitioning-and-consistent-hashing.vi.mp4",
    poster: "/lesson-videos/sd8-partitioning-and-consistent-hashing.webp",
    lang: "vi",
    duration: "3:31",
  },
  // SD 9, Consistency and Availability
  36: {
    src: "/lesson-videos/sd9-consistency-and-availability.vi.mp4",
    poster: "/lesson-videos/sd9-consistency-and-availability.webp",
    lang: "vi",
    duration: "3:44",
  },
  // SD 10, Transactions Across Services
  37: {
    src: "/lesson-videos/sd10-transactions-across-services.vi.mp4",
    poster: "/lesson-videos/sd10-transactions-across-services.webp",
    lang: "vi",
    duration: "3:28",
  },
  // SD 11, Reliability, Overload and Autoscaling
  38: {
    src: "/lesson-videos/sd11-reliability-overload-and-autoscaling.vi.mp4",
    poster: "/lesson-videos/sd11-reliability-overload-and-autoscaling.webp",
    lang: "vi",
    duration: "3:50",
  },
  // SD 12, Observability and SLOs
  39: {
    src: "/lesson-videos/sd12-observability-and-slos.vi.mp4",
    poster: "/lesson-videos/sd12-observability-and-slos.webp",
    lang: "vi",
    duration: "4:16",
  },
  // SD 13, Security for System Design
  40: {
    src: "/lesson-videos/sd13-security-for-system-design.vi.mp4",
    poster: "/lesson-videos/sd13-security-for-system-design.webp",
    lang: "vi",
    duration: "3:41",
  },
  // SD 14, Storage, Search and IDs
  41: {
    src: "/lesson-videos/sd14-storage-search-and-ids.vi.mp4",
    poster: "/lesson-videos/sd14-storage-search-and-ids.webp",
    lang: "vi",
    duration: "4:02",
  },
  // SD 15, The Design Interview Method
  42: {
    src: "/lesson-videos/sd15-the-design-interview-method.vi.mp4",
    poster: "/lesson-videos/sd15-the-design-interview-method.webp",
    lang: "vi",
    duration: "3:39",
  },
  // SD 16, URL Shortener
  43: {
    src: "/lesson-videos/sd16-url-shortener.vi.mp4",
    poster: "/lesson-videos/sd16-url-shortener.webp",
    lang: "vi",
    duration: "3:26",
  },
  // SD 17, Rate Limiter Service
  44: {
    src: "/lesson-videos/sd17-rate-limiter-service.vi.mp4",
    poster: "/lesson-videos/sd17-rate-limiter-service.webp",
    lang: "vi",
    duration: "4:26",
  },
  // SD 18, Notification System
  45: {
    src: "/lesson-videos/sd18-notification-system.vi.mp4",
    poster: "/lesson-videos/sd18-notification-system.webp",
    lang: "vi",
    duration: "3:46",
  },
  // SD 19, News Feed
  46: {
    src: "/lesson-videos/sd19-news-feed.vi.mp4",
    poster: "/lesson-videos/sd19-news-feed.webp",
    lang: "vi",
    duration: "3:18",
  },
  // SD 20, Chat Service
  47: {
    src: "/lesson-videos/sd20-chat-service.vi.mp4",
    poster: "/lesson-videos/sd20-chat-service.webp",
    lang: "vi",
    duration: "3:57",
  },
  // SD 21, Search Autocomplete
  48: {
    src: "/lesson-videos/sd21-search-autocomplete.vi.mp4",
    poster: "/lesson-videos/sd21-search-autocomplete.webp",
    lang: "vi",
    duration: "3:41",
  },
  // SD 22, Video Streaming
  49: {
    src: "/lesson-videos/sd22-video-streaming.vi.mp4",
    poster: "/lesson-videos/sd22-video-streaming.webp",
    lang: "vi",
    duration: "3:44",
  },
  // SD 23, Ride Sharing and Nearby Search
  50: {
    src: "/lesson-videos/sd23-ride-sharing-nearby-search.vi.mp4",
    poster: "/lesson-videos/sd23-ride-sharing-nearby-search.webp",
    lang: "vi",
    duration: "3:24",
  },
  // SD 24, Ticket Booking
  51: {
    src: "/lesson-videos/sd24-ticket-booking.vi.mp4",
    poster: "/lesson-videos/sd24-ticket-booking.webp",
    lang: "vi",
    duration: "3:33",
  },
  // SD 25, Distributed Key-Value Store
  52: {
    src: "/lesson-videos/sd25-distributed-key-value-store.vi.mp4",
    poster: "/lesson-videos/sd25-distributed-key-value-store.webp",
    lang: "vi",
    duration: "3:56",
  },
  // SD 26, Mock System Design Interviews
  53: {
    src: "/lesson-videos/sd26-mock-system-design-interviews.vi.mp4",
    poster: "/lesson-videos/sd26-mock-system-design-interviews.webp",
    lang: "vi",
    duration: "3:43",
  },
  // OOP 1, Why Object-Oriented Programming?
  54: {
    src: "/lesson-videos/oop1-why-object-oriented-programming.vi.mp4",
    poster: "/lesson-videos/oop1-why-object-oriented-programming.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:59",
  },
  // OOP 2, Classes, Objects, and References
  55: {
    src: "/lesson-videos/oop2-classes-objects-and-references.vi.mp4",
    poster: "/lesson-videos/oop2-classes-objects-and-references.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:36",
  },
  // OOP 3, Fields, Methods, and State
  56: {
    src: "/lesson-videos/oop3-fields-methods-and-state.vi.mp4",
    poster: "/lesson-videos/oop3-fields-methods-and-state.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:17",
  },
  // OOP 4, Constructors and `this`
  57: {
    src: "/lesson-videos/oop4-constructors-and-this.vi.mp4",
    poster: "/lesson-videos/oop4-constructors-and-this.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:21",
  },
  // OOP 5, Encapsulation and Access Modifiers
  58: {
    src: "/lesson-videos/oop5-encapsulation-and-access-modifiers.vi.mp4",
    poster: "/lesson-videos/oop5-encapsulation-and-access-modifiers.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:26",
  },
  // OOP 6, Aliasing, Pass-by-Value, and null
  59: {
    src: "/lesson-videos/oop6-aliasing-pass-by-value-and-null.vi.mp4",
    poster: "/lesson-videos/oop6-aliasing-pass-by-value-and-null.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:24",
  },
  // OOP 7, Static vs Instance Members, and the Bank Account Milestone
  60: {
    src: "/lesson-videos/oop7-static-vs-instance-members.vi.mp4",
    poster: "/lesson-videos/oop7-static-vs-instance-members.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:18",
  },
  // OOP 8, Inheritance and the IS-A Relationship
  61: {
    src: "/lesson-videos/oop8-inheritance-and-is-a.vi.mp4",
    poster: "/lesson-videos/oop8-inheritance-and-is-a.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:27",
  },
  // OOP 9, Overriding and `super`
  62: {
    src: "/lesson-videos/oop9-overriding-and-super.vi.mp4",
    poster: "/lesson-videos/oop9-overriding-and-super.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:17",
  },
  // OOP 10, Polymorphism and Dynamic Dispatch
  63: {
    src: "/lesson-videos/oop10-polymorphism-and-dynamic-dispatch.vi.mp4",
    poster: "/lesson-videos/oop10-polymorphism-and-dynamic-dispatch.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:27",
  },
  // OOP 11, Abstract Classes
  64: {
    src: "/lesson-videos/oop11-abstract-classes.vi.mp4",
    poster: "/lesson-videos/oop11-abstract-classes.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:29",
  },
  // OOP 12, Interfaces and Contracts
  65: {
    src: "/lesson-videos/oop12-interfaces-and-contracts.vi.mp4",
    poster: "/lesson-videos/oop12-interfaces-and-contracts.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:52",
  },
  // OOP 13, Composition vs Inheritance
  66: {
    src: "/lesson-videos/oop13-composition-vs-inheritance.vi.mp4",
    poster: "/lesson-videos/oop13-composition-vs-inheritance.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:34",
  },
  // OOP 14, Object Collections, Lifecycle, and the Game Character Simulator
  67: {
    src: "/lesson-videos/oop14-object-collections-and-lifecycle.vi.mp4",
    poster: "/lesson-videos/oop14-object-collections-and-lifecycle.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:48",
  },
  // OOP 15, Associations, Aggregation, and Composition
  68: {
    src: "/lesson-videos/oop15-associations-aggregation-and-composition.vi.mp4",
    poster:
      "/lesson-videos/oop15-associations-aggregation-and-composition.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:58",
  },
  // OOP 16, UML Class Diagrams
  69: {
    src: "/lesson-videos/oop16-uml-class-diagrams.vi.mp4",
    poster: "/lesson-videos/oop16-uml-class-diagrams.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:24",
  },
  // DP 1, The Builder Pattern
  78: {
    src: "/lesson-videos/dp1-the-builder-pattern.vi.mp4",
    poster: "/lesson-videos/dp1-the-builder-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:54",
  },
  // DP 2, The Singleton Pattern and Its Costs
  79: {
    src: "/lesson-videos/dp2-the-singleton-pattern-and-its-costs.vi.mp4",
    poster: "/lesson-videos/dp2-the-singleton-pattern-and-its-costs.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:08",
  },
  // DP 3, The Adapter Pattern
  80: {
    src: "/lesson-videos/dp3-the-adapter-pattern.vi.mp4",
    poster: "/lesson-videos/dp3-the-adapter-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:47",
  },
  // DP 4, The Decorator Pattern
  81: {
    src: "/lesson-videos/dp4-the-decorator-pattern.vi.mp4",
    poster: "/lesson-videos/dp4-the-decorator-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:54",
  },
  // DP 5, The Facade Pattern
  82: {
    src: "/lesson-videos/dp5-the-facade-pattern.vi.mp4",
    poster: "/lesson-videos/dp5-the-facade-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:44",
  },
  // DP 6, The Command Pattern
  83: {
    src: "/lesson-videos/dp6-the-command-pattern.vi.mp4",
    poster: "/lesson-videos/dp6-the-command-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:31",
  },
  // DP 7, The State Pattern
  84: {
    src: "/lesson-videos/dp7-the-state-pattern.vi.mp4",
    poster: "/lesson-videos/dp7-the-state-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:39",
  },
  // DP 8, The Template Method Pattern
  85: {
    src: "/lesson-videos/dp8-the-template-method-pattern.vi.mp4",
    poster: "/lesson-videos/dp8-the-template-method-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "2:37",
  },
  // DP 9, Capstone: Choosing a Pattern
  86: {
    src: "/lesson-videos/dp9-capstone-choosing-a-pattern.vi.mp4",
    poster: "/lesson-videos/dp9-capstone-choosing-a-pattern.webp",
    lang: "vi",
    subtitles: "en",
    duration: "3:22",
  },
};

export function lessonVideoFor(level: number): LessonVideoSource | undefined {
  return VIDEOS[level];
}

export function lessonVideoLevels(): number[] {
  return Object.keys(VIDEOS).map(Number);
}

/** A narrated lesson video served from /lesson-videos/ (D-099). */
export interface LessonVideoSource {
  /** Path of the MP4 file under the frontend's public folder. */
  src: string;
  /** Still frame shown before playback starts. */
  poster: string;
  /** BCP 47 tag of the narration and burnt-in subtitles. */
  lang: string;
  /** Length shown next to the title, in minutes and seconds. */
  duration: string;
}

const VIDEOS: Record<number, LessonVideoSource> = {
  // Level 15, Binary Search (algorithm track pilot)
  15: {
    src: "/lesson-videos/level15-binary-search.vi.mp4",
    poster: "/lesson-videos/level15-binary-search.webp",
    lang: "vi",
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
};

export function lessonVideoFor(level: number): LessonVideoSource | undefined {
  return VIDEOS[level];
}

export function lessonVideoLevels(): number[] {
  return Object.keys(VIDEOS).map(Number);
}

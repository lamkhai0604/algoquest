# Video Streaming

## Learning objectives

- Apply the full design routine to a video service: upload, preparation, storage and playback on phones and laptops with very different connections.
- Explain why a video is stored as many short segments in several qualities with a manifest, and why one large file does not work.
- Describe how a player chooses a quality for each segment from measured download speed and buffer, and size the segment length from the start-up target.
- Size the egress, the origin behind a CDN, the storage of all qualities, and the transcoding workers needed to publish an upload in time.

### Key terms

- **Transcoding.** Converting an uploaded video into other sizes and bitrates, each readable by players.
- **Rendition.** One version of the video at one quality, such as 480p at 1 Mbps. A video has several.
- **Bitrate ladder.** The set of renditions, from low to high bitrate, that every video gets. Here: 0.4, 1, 2.5 and 5 Mbps.
- **Segment.** A short piece of one rendition, here 4 seconds long, stored and delivered as its own file. It starts with a keyframe.
- **Keyframe.** A frame that can be decoded without earlier frames. Because every segment starts with one, a player can switch rendition at any segment boundary.
- **Manifest.** A small text file that lists the renditions and the address of every segment in order (HLS and MPEG-DASH use this idea).
- **Adaptive bitrate (ABR).** The player's rule for choosing the rendition of the next segment from the download speed it measured and the seconds of video it has buffered.
- **Origin and CDN.** The origin keeps every segment; CDN servers near viewers keep copies of recently requested ones (SD 3).
- **Signed URL.** An address with an expiry time and a signature, so only holders of a valid one can fetch the manifest and its segments.

## Problem hook

A school puts its lecture recordings online as one 1080p file per lecture, 5 Mbps. A student on a train has 2 Mbps; the player shows a spinning wheel every few seconds. A student who drags the slider to minute 40 waits while the player fetches a huge range of the file. On the day a new lecture is released, 200,000 students press play within a minute and the single storage server that holds the file runs out of bandwidth. The next day an upload of 100 lectures after a class takes the encoder all night, and nobody can watch them for hours. Last, a link that was shared in a group chat still works for people who should not have it.

These are four problems: playback that adapts to each connection, load at the origin, preparation time, and access control. The design question is how the video is cut, what is stored, and who serves what.

## Intuition

Think of a book mailed to readers a chapter at a time. The publisher prints each chapter in three editions: large print, normal and a pocket edition. A table of contents lists where every edition of every chapter can be fetched. The reader asks for each chapter in the edition that her mailbox, which sometimes fills slowly, can take, and she can start with chapter 7 without receiving 1 to 6. Local post offices (the CDN) keep the popular chapters, so the publisher's warehouse (the origin) is asked only for the first copy of each. A reader with a bad day simply receives pocket editions; the story goes on.

**A link to earlier levels.** Caching, time to live and CDNs come from SD 3; queues, workers and retries from SD 7; signed and expiring access from SD 13; object storage from SD 14; overload and shedding from SD 11; partitioning work into tasks from SD 8.

## When to use

- **Segments and a manifest:** whenever many viewers on different connections watch the same videos, and when seeking and CDN caching matter.
- **A bitrate ladder with adaptive bitrate:** whenever connection speed varies between viewers or during one viewing.
- **Transcoding in chunk tasks on a queue:** whenever uploads arrive in bursts and each must be published within a stated time.
- **A CDN in front of an origin:** whenever the same objects are requested by many viewers, which holds for popular videos.
- **Signed URLs:** whenever a video must be reachable only with a valid, expiring token; a link that is shared can still be used until it expires.

## Template code

There is no code in this level. Apply the **routine** with these questions for a video service:

```text
1. Requirements: upload, playback, seeking, start-up time, publish time
   after an upload, access control, what is out of scope (live video,
   comments, recommendations).
2. Estimates: concurrent viewers x delivered bitrate = egress; CDN hit
   rate -> origin bandwidth -> origin servers; storage of all
   renditions and of the source; transcoding work per upload ->
   workers; start-up time.
3. API: upload(video); play(video) returning a signed manifest address;
   segment addresses listed in the manifest.
4. Data model: the source file; renditions as numbered segments in
   object storage; a manifest per video; video metadata and state
   (uploaded, preparing, ready, failed).
5. High-level design: viewer -> CDN -> origin -> object storage;
   uploader -> source storage -> task queue -> transcoders -> object
   storage -> manifest published.
6. Deep dive: the segment and manifest layout, adaptive bitrate, the
   transcoding tasks and the publish step.
7. Failures: a transcoder lost, an origin server lost, a CDN miss
   storm on a new release, an expired or stolen link.
8. Summary: each requirement and how it is met.
```

## Complexity

The numbers below are a worked set of assumptions: 1 million viewers at peak, an average delivered bitrate of 2.5 Mbps, a CDN that serves 95% of the bytes from its cache (a measured byte hit rate), an origin server that sends 5 Gbps and a busiest server at 1.2 times the average, a library of 100,000 videos of 30 minutes, and the ladder 0.4, 1, 2.5 and 5 Mbps.

**Egress.** 1,000,000 × 2.5 Mbps = 2,500,000 Mbps = 2.5 Tbps at the edge. With 95% of the bytes served by the CDN, 5% × 2,500 Gbps = 125 Gbps reach the origin. Byte rates size the origin's bandwidth; request rates size the edge and any work per request.

**Origin servers.** 1.2 × 125 ÷ n ≤ 5 gives n ≥ 30. After the loss of one, 1.2 × 125 ÷ (n − 1) ≤ 5 gives n − 1 ≥ 30, so 31 servers.

**Requests.** With 4-second segments, each viewer asks for one segment every 4 seconds: 1,000,000 ÷ 4 = 250,000 segment requests per second at the edge.

**Storage.** One rendition of a 30-minute (1,800 s) video is bitrate × 1,800 s. The ladder together is 0.4 + 1 + 2.5 + 5 = 8.9 Mbps: 8.9 × 1,800 = 16,020 Mb = 2,002.5 MB, about 2.0 GB per video; a single 5 Mbps file is 5 × 1,800 ÷ 8 = 1,125 MB. A source of 10 Mbps adds 2,250 MB. For 100,000 videos, the ladder takes about 200 TB and the sources 225 TB.

**Choosing a rendition.** The player picks the highest rendition whose bitrate is at most 0.8 times the throughput it measured. At 3 Mbps the limit is 2.4 Mbps, so it picks 1 Mbps (the 2.5 Mbps rendition needs 3.125 Mbps).

**Start-up.** Connection setup 0.3 s, manifest 0.1 s, first request 0.1 s, and a first segment of the 1 Mbps rendition (4 s × 1 Mbps = 4 Mb) at 5 Mbps: 0.8 s; 0.3 + 0.1 + 0.1 + 0.8 = 1.3 s.

| Method                        | How                                              | Fails when                                                                                                              |
| ----------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| One file, one quality         | every viewer reads byte ranges of one 1080p file | viewers below 5 Mbps stall, and nothing lets the quality change                                                         |
| One file per rendition        | the player switches by asking for other ranges   | switching needs a keyframe index, and a CDN caches arbitrary ranges less well than whole files                          |
| Segments, ladder and manifest | short files per rendition, listed in a manifest  | the number of objects grows (segments × renditions × videos), and preparation must finish all of them before publishing |

## Common mistakes

- **Serving one file at one quality.** Slow viewers stall and fast viewers get nothing better. Prepare a ladder and let the player choose.
- **Choosing a quality from the last second only.** A single fast segment makes the player jump up and then stall. Use measured throughput with a margin (0.8 here) and drop when the buffer is low.
- **Segments that do not start at a keyframe.** The player cannot switch cleanly. Cut every rendition at the same boundaries, each starting with a keyframe.
- **Letting every viewer hit the origin.** The origin would carry 2.5 Tbps. Serve segments from a CDN and size the origin for the misses only.
- **One task per whole video.** A lost worker repeats hours of work, and a burst of uploads waits behind long tasks. Split the work into chunk tasks.
- **Publishing a manifest before every segment exists.** Viewers get errors in the middle. Publish the manifest only after all renditions are complete and checked.
- **A permanent public address.** A shared link works forever. Sign addresses with an expiry time.

## Edge cases

- **Seeking.** The player reads the manifest, computes which segment holds the time, and fetches it; nothing before it is needed.
- **A new release.** Many viewers ask for the same first segments at once. The CDN sends one request to the origin per segment for each of its locations and makes the others wait for it, so the origin sees misses, not viewers.
- **A slow or dropped connection.** The buffer (here about 20 seconds, 5 segments) hides short drops. If it falls under 8 seconds the player moves to a lower rendition; if it empties, playback stops until the next segment arrives.
- **A failed transcoding task.** The task goes back to the queue and another worker repeats it. The output name is `(video, rendition, chunk)`, so a repeat overwrites the same object and nothing is duplicated. After 3 failures the video is marked failed and the uploader is told.
- **A lost origin server.** The balancer stops using it; the others carry 1.2 × 125 ÷ 30 = 5 Gbps each in the example (31 servers, 30 remain).
- **A CDN problem.** The manifest can list a second host for each rendition; the player tries it after a timeout.
- **An expired link.** The signed address stops working at its expiry; the player asks the service for a new one. The CDN checks the signature at the edge, so an invalid request never reaches the origin.
- **Source and renditions.** Keep the source: a new rendition (a new codec or a higher quality) can be prepared later from it.

### Extension (optional): live video

Live streams create segments as time passes, and the manifest is updated every few seconds; the same segments and ladder apply, but the publish delay is the segment length plus the preparation time. It is a separate design.

## Worked example

**Problem:** Design the video service of an online-course site. Measured: 200,000 viewers at peak, an average delivered bitrate of 2 Mbps. A CDN serves 95% of the bytes from its cache (measured byte hit rate), and the origin servers send the rest, each at most 4 Gbps; a load balancer gives the busiest origin server at most 1.2 times the average. Videos are 30 minutes; the ladder is 0.4, 1, 2.5 and 5 Mbps; segments are 4 seconds; a source is 10 Mbps; the library has 20,000 videos and grows by 400 videos a day. Uploads: measured peak of 100 videos whose uploads end within 5 minutes after a class; take the worst case that all 100 end at the same moment, with all workers idle and the queue empty (bursts are at least 2 hours apart, measured). Preparation: each video is cut into chunks of 1 minute and every chunk is encoded in each of the 4 renditions; one such task takes 21 seconds on a worker (20 seconds of encoding and 1 second of overhead, measured), and the queue gives tasks to free workers in order. After the last task, checking and publishing the manifests of all 100 videos takes 60 seconds in all (measured, including any waiting). A worker that fails is noticed within 30 seconds and its task is queued again as one more task. Playback must start within 2 seconds of pressing play for a viewer whose throughput is at least 5 Mbps when the manifest and the first segment are at the CDN: connection setup takes at most 0.3 s, the manifest 0.1 s, the request for the first segment 0.1 s. A video must be watchable within 30 minutes of the end of its upload at the stated peak. Only holders of a valid signed address may play; an address expires after 2 hours. One lost origin server, or up to 10 transcoding workers unavailable at the start of a burst plus one failure during it, must not stop playback or breach the publishing time. Design the video service.

**Solution:**

1. **Requirements.** (F1) Upload a video. (F2) Play it with the quality adapting on connections of at least 0.5 Mbps (the lowest rendition is 0.4 Mbps and the 0.8 rule needs 0.4 ÷ 0.8 = 0.5 Mbps); below that, playback may stall. (F3) Seek to any point. (N1) Playback starts within 2 seconds under the stated conditions. (N2) A video is watchable within 30 minutes of the end of its upload at the stated peak. (N3) Only holders of a valid signed address can play, until it expires; a link that is shared can be used until then. (N4) One origin server, or up to 10 transcoding workers unavailable at the start of a burst plus one failure during it, can fail without stopping playback or breaching N2. Out of scope: live video, comments, recommendations, captions.
2. **Estimates.** Egress: 200,000 × 2 Mbps = 400,000 Mbps = 400 Gbps; the CDN serves 95% of the bytes, so 5% × 400 = 20 Gbps reach the origin. Origin servers: 1.2 × 20 ÷ n ≤ 4 gives n ≥ 6; after the loss of one, n − 1 ≥ 6, so 7 servers (with 6 left the busiest sends 1.2 × 20 ÷ 6 = 4 Gbps). Segment requests at the edge: 200,000 ÷ 4 = 50,000 per second. Storage: the ladder is 8.9 Mbps, so 8.9 × 1,800 = 16,020 Mb ≈ 2.0 GB per video; the source 10 × 1,800 ÷ 8 = 2,250 MB ≈ 2.25 GB; about 4.25 GB per video, 20,000 × 4.25 = 85 TB, and 400 × 4.25 = 1.7 TB added a day. Preparation: a 30-minute video is 30 chunks × 4 renditions = 120 tasks × 21 s = 2,520 worker-seconds; 100 videos are 252,000 worker-seconds. The 12,000 tasks are equal and indivisible, so N idle workers finish them in ceil(12,000 ÷ N) waves of 21 seconds, and ceil(12,000 ÷ N) × 21 + 60 ≤ 1,800 allows at most 82 waves, so N ≥ 12,000 ÷ 82 = 146.3, which means 147 at least; take 160: 75 waves × 21 = 1,575 s, so 1,635 s ≈ 27.3 minutes; with 10 workers unavailable, 150 workers need 80 waves × 21 = 1,680 s, so 1,740 s = 29 minutes; one failure during the burst adds at most 30 + 21 = 51 s, so 1,791 s, within 1,800. Start-up: the player starts on the 1 Mbps rendition: 4 s × 1 Mbps = 4 Mb ÷ 5 Mbps = 0.8 s; 0.3 + 0.1 + 0.1 + 0.8 = 1.3 s, within 2.
3. **API.** `upload(video)` returns an ID; `play(videoId)` returns the address of the manifest, signed and valid for 2 hours; the manifest lists, for each rendition, its bitrate and the ordered segment addresses (each signed through the same token).
4. **Data model.** `videos(id, owner, state, duration)` with the state `uploaded`, `preparing`, `ready` or `failed`; the source in object storage; renditions as objects named `(video, rendition, chunk or segment number)`; one manifest per video; the task queue holds `(video, rendition, chunk)`.
5. **High-level design.** Viewer → CDN, which checks the signature → on a miss the origin → object storage. Uploader → source storage → task queue → transcoders → object storage → publish step that checks the output and writes the manifest.
6. **Deep dive.** _Segments and manifest:_ every rendition is cut at the same 4-second boundaries, each starting with a keyframe, so the player can change rendition at any boundary. _Adaptive bitrate:_ start on the 1 Mbps rendition; after each segment pick the highest rendition at most 0.8 × the measured throughput; step down when the buffer falls under 8 seconds; the buffer target is 20 seconds. _Preparation:_ chunk tasks are queued, a worker takes a task, writes its output under its fixed name and acknowledges it; a task that is not acknowledged returns to the queue; after 3 failures the video is marked failed. _Publish:_ when all 120 tasks of a video are acknowledged, the publish step checks that every segment exists, writes the manifest and sets the state to `ready`. _Release:_ the CDN sends one request per missing segment for each location and holds the others.
7. **Failures.** An origin server lost: the 6 left send at most 4 Gbps each. A worker lost: its task returns to the queue, and the bound above holds for up to 10 unavailable workers plus one failure during the burst (1,791 s). A bad or stolen link: it expires within 2 hours and the CDN refuses invalid signatures. A burst larger than 100 videos, or a second burst before the queue is empty: videos wait in the queue longer, N2 is missed, and an alert is raised. A CDN host failing: the manifest lists a second host and the player tries it after a timeout.
8. **Summary.** F1 and F3 by upload and segments; F2 by the ladder and adaptive bitrate; N1 by 1.3 seconds of measured steps; N2 by chunk tasks on 160 workers: 27.3 minutes, 29 with 10 unavailable and 29.9 with one failure as well; N3 by signed, expiring addresses checked at the edge; N4 by 7 origin servers and tasks that return to the queue.

**Answer:** Each video is stored as 4-second segments in four renditions (about 2.0 GB per video) with a manifest, and is prepared by chunk tasks on 160 workers, which publishes a burst of 100 uploads within about 27 minutes. Viewers fetch signed manifests and segments through a CDN that serves 95% of the 400 Gbps, leaving 20 Gbps for 7 origin servers, and the player picks each segment's rendition from its measured speed so that playback starts in about 1.3 seconds.

## Check Your Understanding

Close the lesson and explain each question below in your own words, aloud or in a few lines. Try first, then compare with the reference points. If a point is missing, go back to the section it names and try again. This is practice for you: nothing here is scored or stored.

1. Why store a video as short segments in several renditions with a manifest, instead of one file at one quality?
2. A viewer measures 3 Mbps. Which rendition of the ladder 0.4, 1, 2.5 and 5 Mbps does the player pick, using the 0.8 rule, and why not the highest one it can download?
3. 1,000,000 viewers at peak receive 2.5 Mbps on average, the CDN serves 95% of the bytes, and an origin server sends 5 Gbps with a busiest-server factor of 1.2. How many origin servers survive the loss of one?
4. Why does every segment start with a keyframe, and why must every rendition be cut at the same boundaries?
5. Why split transcoding into chunk tasks, and how do you find the number of workers needed to publish 100 uploads in time, given that tasks are indivisible?
6. Why publish the manifest only after every segment exists, and what do signed addresses protect?

### Reference points

Compare after you have tried. Your wording can differ; the reasoning should match.

1. One file at one quality stalls slow viewers and gives fast viewers nothing better, seeking needs large ranges, and the CDN caches arbitrary ranges badly. Segments in a ladder let the player choose per segment, seek by fetching one segment, and let the CDN keep whole small files (Problem hook; Complexity table).
2. 0.8 × 3 = 2.4 Mbps, so it picks the 1 Mbps rendition; the 2.5 Mbps one needs 3.125 Mbps. The margin keeps the buffer from draining when throughput varies (Complexity; Common mistakes).
3. 1,000,000 × 2.5 Mbps = 2.5 Tbps; 5% = 125 Gbps at the origin; 1.2 × 125 ÷ 5 = 30 servers carry it, so 31 survive the loss of one (Complexity).
4. A player can decode a segment only if it starts at a frame that needs nothing before it, and a switch happens at a segment boundary; if renditions were cut at different times, the switch would repeat or skip video (Key terms; Common mistakes).
5. A whole-video task would repeat hours of work after a failure and make a burst wait. Chunk tasks are short and independent: 30 chunks × 4 renditions × 21 s = 2,520 worker-seconds per video, 252,000 for 100 videos. Tasks are indivisible, so N workers need ceil(12,000 ÷ N) waves of 21 s, and ceil(12,000 ÷ N) × 21 + 60 ≤ 1,800 needs N ≥ 147; dividing 252,000 by 1,740 gives 145 but ignores the partly filled last wave (Edge cases; Worked example, step 2).
6. A manifest that lists missing segments gives viewers errors mid-playback. Signed addresses expire and carry a signature the CDN checks at the edge, so a shared link stops working and invalid requests never reach the origin (Common mistakes; Edge cases).

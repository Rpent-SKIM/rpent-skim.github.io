# Complete real-world recordings

The website uses the eight H.264 files under `assets/replays/complete/`. Each pair starts at the beginning of both original recordings. Both videos use the lowest integer speed that fits the longer recording into one minute, calculated as `ceil(longer_camera_seconds / 60)`. The page plays the exported MP4 files at their native speed.

To regenerate them, use Python 3 and an FFmpeg build with libx264, libwebp, zscale and tonemap. Run this from the checkout with the paths to the original MOV files and the extracted archives.

```powershell
python scripts/build-robot-videos.py <mov-folder> <extracted-folder>
```

The MOV folder may contain subfolders. The names and method assignments come from `assets/real-world/sections/分段对照表.csv`. The extracted folder must contain `nc1.mkv`, `nonc1.mkv` and the `yam_rjj` directory with both overhead recordings. Append one or more task keys to rebuild a subset.

| Task | Key | SKIM | Full History | Speed |
| --- | --- | --- | --- | --- |
| Clear Workspace | handoff | Task 7 nc | Task 7 full | 50× |
| Arrange Objects | packing | Task 10 nc | Task 10 full | 82× |
| Organize Tabletop | desktop | nc1.mkv | nonc1.mkv | 51× |
| Sort Bottles | bottles | 04, trial 02 | 03, trial 06 | 14× |

All videos retain the complete visual timeline. The export resamples to 30 frames per second, omits audio and converts HLG footage to SDR. The time above each video is the original camera time. The shared control below shows viewing time.

Task 7 and Task 10 use request completion times plus the estimated camera offsets in the CSV. Requests outside the recording are counted at the nearest endpoint. Missing token usage stays unknown and does not contribute to cumulative totals. The G2 desk request log uses the CSV's estimated video completion timestamps for each response. The two YAM runs use main-model and vision requests from the detailed logs, aligned to each run's first home-position event. Requests before that event are held at time zero. Both curves use known cumulative token totals when usage is missing and retain latency for those requests.

Run `npm run verify` to rebuild the static assets and check the data. The original recordings are only needed for regeneration.

"""Build silent, full-length comparisons from the original camera files.
Usage: python scripts/build-robot-videos.py <Downloads> <extracted-video-folder> [--metadata-only] [task ...]
The second folder contains nc1.mkv, nonc1.mkv and yam_rjj/*.mp4.
FFmpeg and ffprobe must be on PATH. Run in the repository root.
"""
import csv, json, math, subprocess, sys
from pathlib import Path

MAX_PLAYBACK_SECONDS = 60

downloads, extracted = map(Path, sys.argv[1:3])
replays = Path('assets/replays')
source = Path('assets/real-world')
mapping = {}
with (source/'sections'/'分段对照表.csv').open(encoding='utf-8-sig', newline='') as f:
    for row in csv.DictReader(f):
        mapping[row['对应日志'].split('_',2)[-1]] = row

def original(key):
    return next(downloads.glob('**/' + mapping[key]['原视频']))

def probe(path):
    fields = 'stream=duration,color_transfer,width,height:format=duration'
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
        '-show_entries', fields, '-of','json',str(path)]))
    stream = info['streams'][0]
    return float(stream.get('duration',info['format']['duration'])), stream

def request_log(key, duration):
    item = mapping[key]
    offset = float(item['视频秒减日志elapsed秒_估计'])
    points, missing, latency = [], 0, 0
    with (source/'logs'/item['对应日志']/'request_time_tokens.csv').open(encoding='utf-8-sig',newline='') as f:
        for index,row in enumerate(csv.DictReader(f),1):
            delay = float(row['request_latency_s'])
            latency += delay
            finish = float(row['elapsed_from_first_request_s']) + delay + offset
            missing += row['usage_available'].lower() != 'true'
            points.append(dict(time=round(max(0,min(finish,duration)),6), requests=index,
                input=int(row['cumulative_recorded_input_tokens']),cached=int(row['cumulative_recorded_cached_input_tokens']),
                latency=round(latency,6)))
    return dict(duration=duration, points=points, missingUsageRequests=missing)

def encode(path, stream, rate, target, seconds):
    # Retain the whole camera timeline, including waiting and recovery time.
    # Select frames by presentation timestamp before the expensive HDR conversion.
    vf = [f'settb=AVTB,setpts=(PTS-STARTPTS)/{rate}', 'fps=30:round=near:eof_action=pass']
    width = min(960, stream['width'])
    if stream.get('color_transfer') == 'arib-std-b67':
        vf += [f'zscale=w={width}:h=-2:transfer=linear:npl=350', 'format=gbrpf32',
               'zscale=primaries=bt709','tonemap=mobius:desat=1.5',
               'zscale=transfer=bt709:matrix=bt709:range=tv']
    else:
        vf += [f'scale={width}:-2:flags=lanczos:out_range=tv']
    vf += ['setsar=1', 'format=yuv420p']
    out = target.with_suffix('.tmp.mp4')
    subprocess.run(['ffmpeg','-hide_banner','-v','error','-nostdin','-y','-threads','6','-i',str(path),
        '-map','0:v:0','-an','-map_metadata','-1','-vf',','.join(vf),'-c:v','libx264','-preset','veryfast',
        '-threads','6','-crf','21','-maxrate','2300k','-bufsize','4200k','-g','60','-movflags','+faststart',
        '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',str(out)], check=True)
    actual, output = probe(out)
    if actual > MAX_PLAYBACK_SECONDS or abs(actual-seconds/rate) >= .05 or out.stat().st_size >= 100*1024**2:
        raise ValueError((out, actual,seconds/rate,out.stat().st_size))
    out.replace(target)
    poster = 'cover.webp' if target.stem == 'skim' else 'full-cover.webp'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(target),'-frames:v','1','-quality','84',
                    str(target.parent/poster)],check=True)
    print(target, 'duration', actual, 'bytes',target.stat().st_size, flush=True)

tasks = {
    'handoff': ('task7', 'Clear Workspace'),
    'packing': ('task10', 'Arrange Objects'),
    'desktop': (None, 'Organize Tabletop'),
    'bottles': (None, 'Sort Bottles')
}
options = sys.argv[3:]
metadata_only = '--metadata-only' in options
for key in [arg for arg in options if arg != '--metadata-only'] or tasks:
    task,title = tasks[key]
    if task:
        paths = [original(task+'_'+m) for m in ('nc','full')]
    elif key == 'desktop':
        paths = [extracted/f for f in ('nc1.mkv','nonc1.mkv')]
    else:
        paths = [next((extracted/'yam_rjj').glob(prefix+'*.mp4')) for prefix in ('04_', '03_')]
    videos = [probe(path) for path in paths]
    seconds = [v[0] for v in videos]
    rate = max(1,math.ceil(max(seconds)/MAX_PLAYBACK_SECONDS))
    print(key, seconds,rate,'x',flush=True)
    folder = replays/'complete'/key
    folder.mkdir(exist_ok=True,parents=True)
    if not metadata_only:
        for path, (duration, stream), mode in zip(paths,videos,('skim','full')):
            encode(path,stream,rate,folder/(mode+'.mp4'),duration)
    if task:
        logs = [request_log(task+'_'+m,duration) for m,duration in zip(('nc','full'),seconds)]
        (folder/'request-log.json').write_text(json.dumps(logs,separators=(',',':'))+'\n',encoding='utf-8')
    meta = dict(title=title,seconds=seconds,rate=rate)
    (folder/'recording.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf-8')

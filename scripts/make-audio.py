"""
يولّد مقاطع الصوت من قائمة الجمل بمحرّك Supertonic 3 المفتوح، لكل صوت بالتطبيق.

    pip install sherpa-onnx numpy
    node scripts/list-audio.mjs list.json
    python scripts/make-audio.py list.json <مجلد النموذج> public/audio [جزء/من كم]

النموذج: sherpa-onnx-supertonic-3-tts-int8 من إصدارات k2-fsa/sherpa-onnx.
كل صوت بينقال فيه كلام الطالب والكلمات. وكلام الشخص التاني (voice 0) بيتولّد لـ anna و paul بس،
لأن الشخص التاني دايمًا من الجنس التاني. بيولّد الناقص بس.
"""
import json, os, subprocess, sys
import numpy as np
import sherpa_onnx as so

VOICES = {'anna': 1, 'paul': 8, 'marie': 4, 'lena': 2}
OTHER = ('anna', 'paul')

items, d, out = json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2].rstrip('/') + '/', sys.argv[3]
part, of = (int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/'))
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
    duration_predictor=d + 'duration_predictor.int8.onnx', text_encoder=d + 'text_encoder.int8.onnx',
    vector_estimator=d + 'vector_estimator.int8.onnx', vocoder=d + 'vocoder.int8.onnx',
    tts_json=d + 'tts.json', unicode_indexer=d + 'unicode_indexer.bin', voice_style=d + 'voice.bin'))))

def speak(text, sid, lang='de', open_end=False):
    text = text.replace(' (m/w/d)', '').replace(' / ', ', ')
    if text[-1] not in '.!?':
        text += ',' if open_end else '.'
    g = so.GenerationConfig()
    g.sid, g.num_steps, g.speed = sid, 12, 1.0
    g.extra['lang'] = lang
    r = tts.generate(text, g)
    a, rate = np.array(r.samples, np.float32), r.sample_rate
    loud = np.flatnonzero(np.abs(a) > .012 * max(1e-6, float(np.abs(a).max())) * 2)
    a = a[max(0, loud[0] - int(rate * .05)):loud[-1] + int(rate * .08)]
    body = a[np.abs(a) > .01]
    a = a * min(.12 / float(np.sqrt(np.mean(body ** 2))), .95 / float(np.abs(a).max()))
    return np.concatenate([np.zeros(int(rate * .06), np.float32), a, np.zeros(int(rate * .12), np.float32)]), rate

todo = [(v, it) for v in VOICES for it in items if it['voice'] == 1 or v in OTHER]
for i, (v, it) in enumerate(todo):
    path = f"{out}/{v}/{it['id']}.mp3"
    if i % of != part or os.path.exists(path):
        continue
    os.makedirs(os.path.dirname(path), exist_ok=True)
    a, rate = speak(it['text'], VOICES[v], it.get('lang', 'de'), it.get('open', False))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '32k', '-f', 'mp3', path + '.tmp'], input=a.tobytes(), check=True)
    os.rename(path + '.tmp', path)

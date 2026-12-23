"""
يولّد مقاطع الصوت من قائمة الجمل بمحرّك Piper المفتوح.

    pip install piper-tts numpy
    node scripts/list-audio.mjs list.json
    python scripts/make-audio.py list.json <مجلد الأصوات> public/audio [جزء من كم]

الصوت: de_DE-thorsten-high من مشروع Thorsten-Voice، رخصة CC0.
voice 0 (الشخص التاني بالحوار) نفس الصوت بطبقة أخفض. جرّبنا kerstin-low وطلع أقل وضوحًا بكتير.
بيولّد الناقص بس، فإضافة جملة جديدة ما بتعيد كلشي.
"""
import json, os, subprocess, sys
import numpy as np
import onnxruntime as ort
from piper_tts import PiperVoice, SynthesisConfig

items, voices, out = json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2], sys.argv[3]
part, of = (int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/'))
os.makedirs(out, exist_ok=True)
model = next(os.path.join(r, f) for r, _, fs in os.walk(voices) for f in fs if f == 'de_DE-thorsten-high.onnx')
p = PiperVoice.load(model)
opts = ort.SessionOptions()
opts.intra_op_num_threads = 1  # كم عملية مع بعض أسرع من خيوط كتيرة
p.session = ort.InferenceSession(model, opts, providers=['CPUExecutionProvider'])
LOWER = .9

def speak(text):
    text = text.replace(' (m/w/d)', '').replace(' / ', ', ')
    if text[-1] not in '.!?':
        text += '.'
    chunks = []
    for sentence in p.phonemize(text):
        audio = p.phoneme_ids_to_audio(p.phonemes_to_ids(sentence), SynthesisConfig(length_scale=1.08))
        audio = audio[0] if isinstance(audio, tuple) else audio
        chunks += [np.asarray(audio, dtype=np.float32).flatten(), np.zeros(int(p.config.sample_rate * .22), np.float32)]
    a = np.concatenate(chunks[:-1])
    loud = a[np.abs(a) > .01]
    if len(loud):
        a = a * min(.12 / float(np.sqrt(np.mean(loud ** 2))), .95 / float(np.max(np.abs(a))))
    rate = p.config.sample_rate
    return np.concatenate([np.zeros(int(rate * .06), np.float32), a, np.zeros(int(rate * .12), np.float32)]), rate

for i, it in enumerate(items):
    path = f"{out}/{it['id']}.mp3"
    if i % of != part or os.path.exists(path):
        continue
    a, rate = speak(it['text'])
    pitch = ['-af', f'asetrate={rate * LOWER},aresample=22050,atempo={1 / LOWER:.4f}'] if it['voice'] == 0 else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', *pitch, '-ar', '22050', '-b:a', '32k', '-f', 'mp3', path + '.tmp'], input=a.tobytes(), check=True)
    os.rename(path + '.tmp', path)

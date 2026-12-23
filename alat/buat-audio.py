#!/usr/bin/env python3
"""Membuat MP3 paket beraudio dengan Kokoro (Apache 2.0) di komputer ini. Aplikasi tidak pernah memanggil layanan suara.

  python3 alat/buat-audio.py siapkan              sekali saja: pustaka dan model (2 GB) ke ~/Library/Caches/scores-audio
  python3 alat/buat-audio.py buat ielts-l-001 ... MP3 ke audio/<id>/<p>.mp3, lalu detik dan waktu ke berkas soal
  python3 alat/buat-audio.py cek ielts-l-001 ...  dengarkan ulang dengan pengenal suara Whisper dan bandingkan dengan naskah, lalu catat di tinjau.didengar
  tanpa id: semua paket yang audionya belum ada atau naskahnya berubah (buat), semua yang belum diperiksa (cek)
"""
import datetime, hashlib, json, os, re, subprocess, sys, time, unicodedata
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
SIMPAN = Path.home() / 'Library/Caches/scores-audio'
PY = SIMPAN / 'env/bin/python'
LAJU, KBPS = 24000, 48
DIAM = {'ganti': 0.45, 'sama': 0.28}  # jeda antarbaris: ganti pembicara, pembicara yang sama
JEDA = re.compile(r'^\(jeda (\d+(?:\.\d)?)\)$')
PAKET = ['kokoro==0.9.4', 'torch==2.8.0', 'lameenc==1.9.0', 'soundfile', 'numpy', 'pip']


def siapkan():
    SIMPAN.mkdir(parents=True, exist_ok=True)
    env = {**os.environ, 'UV_PYTHON_INSTALL_DIR': str(SIMPAN / 'python'), 'UV_CACHE_DIR': str(SIMPAN / 'uv-cache')}
    jalan = lambda *a: subprocess.run([str(x) for x in a], check=True, env=env)
    if not (SIMPAN / 'alat/bin/uv').exists():
        jalan(sys.executable, '-m', 'venv', SIMPAN / 'alat')
        jalan(SIMPAN / 'alat/bin/pip', '-q', 'install', 'uv')
    if not PY.exists():
        jalan(SIMPAN / 'alat/bin/uv', 'venv', '--python', '3.12', SIMPAN / 'env')
    jalan(SIMPAN / 'alat/bin/uv', 'pip', 'install', '--python', PY, *PAKET)


def sidik(p):
    """Sama persis dengan sidikNaskah() di tests/bentuk-audio.mjs."""
    baris = [f"{x['p']}|{','.join(sorted(f'{a}={b}' for a, b in x['suara'].items()))}|{x['isi']}" for x in p['teks']]
    return hashlib.sha256('\n'.join(baris).encode()).hexdigest()[:16]


def semua():
    for f in sorted((AKAR / 'soal').rglob('*.json')):
        if f.parent.name == 'listening' or f.name.startswith('ibt-u-'):
            yield f


def tulis(f, p):
    f.write_text(json.dumps(p, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def buat(berkas):
    import lameenc, numpy as np, torch
    from kokoro import KPipeline
    torch.set_num_threads(max(1, (os.cpu_count() or 4) // int(os.environ.get('BAGI', 1))))
    pipa = {}
    def ucap(teks, suara):
        a = suara[0]
        if a not in pipa: pipa[a] = KPipeline(lang_code=a, repo_id='hexgrad/Kokoro-82M', model=next(iter(pipa.values())).model if pipa else True)
        x = np.concatenate([np.asarray(r.audio) for r in pipa[a](teks, voice=suara, speed=float(os.environ.get('LAJU', 0.95)))])
        ada = np.flatnonzero(np.abs(x) > 0.004)  # buang diam di tepi supaya jedanya ditentukan naskah
        x = x[max(0, ada[0] - 1200):ada[-1] + 2400] if len(ada) else x
        rms = np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)) if (np.abs(x) > 0.01).any() else 1
        return x * min(0.09 / rms, 0.89 / max(np.abs(x).max(), 1e-6))  # semua pembicara sama kerasnya, sekitar -21 dBFS
    for f in berkas:
        p, mulai, jumlah = json.loads(f.read_text(encoding='utf-8')), time.time(), 0
        for x in p['teks']:
            potong, waktu, n, lalu = [], [], 0, None
            def tambah(a):
                nonlocal n
                potong.append(a); n += len(a)
            for b in x['isi'].split('\n'):
                m = JEDA.match(b)
                if m:
                    waktu.append(round(n / LAJU, 1)); tambah(np.zeros(int(float(m[1]) * LAJU))); lalu = None; continue
                nama, kata = b.split(': ', 1)
                if lalu: tambah(np.zeros(int(DIAM['sama' if nama == lalu else 'ganti'] * LAJU)))
                waktu.append(round(n / LAJU, 1)); tambah(ucap(kata, x['suara'][nama])); lalu = nama
            tambah(np.zeros(int(0.4 * LAJU)))
            e = lameenc.Encoder(); e.set_bit_rate(KBPS); e.set_in_sample_rate(LAJU); e.set_channels(1); e.set_quality(2); e.silence()
            isi = e.encode((np.concatenate(potong) * 32767).astype('<i2').tobytes()) + e.flush()
            tujuan = AKAR / 'audio' / p['id'] / f"{x['p']}.mp3"
            tujuan.parent.mkdir(parents=True, exist_ok=True)
            tujuan.write_bytes(isi)
            x['detik'], x['waktu'] = round(n / LAJU, 1), waktu
            jumlah += len(isi)
        # menit: lama audio ditambah waktu memeriksa jawaban di bagian terakhir
        if p['bagian'] == 'listening' and p.get('ke'): p['menit'] = -(-int(sum(x['detik'] for x in p['teks']) + 45) // 60)
        p['audio'] = {'kb': round(jumlah / 1024), 'sidik': sidik(p)}
        (p.get('tinjau') or {}).pop('didengar', None)
        tulis(f, p)
        print(f"{p['id']}: {sum(x['detik'] for x in p['teks']):.0f} detik audio, {p['audio']['kb']} KB, dibuat {time.time() - mulai:.0f} detik", flush=True)


HILANG = 5  # kata berturut-turut yang tidak terdengar sama sekali
def cek(berkas):
    """Whisper menuliskan yang terdengar. Selisih katanya ditampilkan untuk dibaca, dan yang di atas 6% atau kehilangan satu kalimat dianggap gagal."""
    import difflib, soundfile, torch, warnings
    import numpy as np
    warnings.filterwarnings('ignore')
    import transformers; transformers.logging.set_verbosity_error(); transformers.utils.logging.disable_progress_bar()
    from transformers import WhisperForConditionalGeneration, WhisperProcessor
    torch.set_num_threads(max(1, (os.cpu_count() or 4) // int(os.environ.get('BAGI', 1))))
    nama = os.environ.get('WHISPER', 'openai/whisper-small.en')
    olah = WhisperProcessor.from_pretrained(nama)
    model = WhisperForConditionalGeneration.from_pretrained(nama).eval()
    def rapi(s):  # cara menulis angka dan ejaan tidak dihitung sebagai beda: "9.15" dan "915", "double r" dan "r r"
        s = re.sub(r'\bdouble,? ([a-z])\b', r'\1 \1', olah.tokenizer.normalize(unicodedata.normalize('NFKC', s)))
        return re.sub(r'(?<=\d)[.,: ]+(?=\d)', '', s).replace('£', '').replace('$', '').split()
    def dengar(a):
        x = olah(a, sampling_rate=16000, return_tensors='pt')
        with torch.no_grad(): return olah.batch_decode(model.generate(x.input_features, max_new_tokens=400), skip_special_tokens=True)[0]
    gagal = 0
    for f in berkas:
        p, kata, beda = json.loads(f.read_text(encoding='utf-8')), 0, []
        for x in p['teks']:
            a, laju = soundfile.read(AKAR / 'audio' / p['id'] / f"{x['p']}.mp3", dtype='float32')
            a = np.interp(np.arange(0, len(a), laju / 16000), np.arange(len(a)), a).astype('float32')
            baris, i = x['isi'].split('\n'), 0
            while i < len(baris):  # beberapa baris sekaligus, paling lama 25 detik, supaya cepat dan ada konteksnya
                if JEDA.match(baris[i]): i += 1; continue
                j = i
                batas = lambda k: x['waktu'][k] if k < len(baris) else x['detik']
                while j + 1 < len(baris) and not JEDA.match(baris[j + 1]) and batas(j + 2) - x['waktu'][i] <= 25: j += 1
                def banding(m, n):
                    mau = rapi(' '.join(b.split(': ', 1)[1] for b in baris[m:n + 1]))
                    dapat = rapi(dengar(a[int(x['waktu'][m] * 16000):int(batas(n + 1) * 16000) + 1600]))
                    isi = [(a1, a2, b1, b2) for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, mau, dapat, autojunk=False).get_opcodes() if op != 'equal' and ''.join(mau[a1:a2]) != ''.join(dapat[b1:b2])]
                    return [(x['p'], m + 1, ' '.join(mau[max(0, a1 - 2):a2 + 1]), ' '.join(dapat[max(0, b1 - 2):b2 + 1]), max(a2 - a1, b2 - b1), a2 - a1 - b2 + b1) for a1, a2, b1, b2 in isi], len(mau)
                ini, n = banding(i, j)
                if j > i and any(b[5] >= HILANG for b in ini):  # Whisper kadang melompati kalimat setelah jeda: dengarkan lagi satu per satu
                    ini = [b for k in range(i, j + 1) for b in banding(k, k)[0]]
                kata += n; beda += ini
                i = j + 1
        persen = 100 * sum(b[4] for b in beda) / max(kata, 1)
        lolos = persen <= 6 and not any(b[5] >= HILANG for b in beda)
        gagal += not lolos
        print(f"{'✓' if lolos else '✗'} {p['id']}: {persen:.1f}% kata terdengar berbeda", flush=True)
        if lolos and not (p.get('tinjau') or {}).get('didengar'):  # jujur: yang memeriksa mesin. Pemilik yang sudah mendengarkan menggantinya dengan namanya
            p = json.loads(f.read_text(encoding='utf-8'))
            p['tinjau'] = {**(p.get('tinjau') or {}), 'didengar': f'mesin {datetime.date.today()}'}
            tulis(f, p)
        for q, b, mau, dapat, *_ in beda: print(f'    {q}:{b}  naskah "{mau}"  terdengar "{dapat}"', flush=True)
    return gagal


if __name__ == '__main__':
    perintah, pilih = (sys.argv[1:2] or [''])[0], sys.argv[2:]
    if perintah == 'siapkan': siapkan(); sys.exit()
    if perintah not in ('buat', 'cek'): print(__doc__); sys.exit(1)
    if not PY.exists(): sys.exit('Belum disiapkan. Jalankan: python3 alat/buat-audio.py siapkan')
    if Path(sys.prefix).resolve() != PY.parent.parent.resolve():
        os.environ['HF_HOME'] = str(SIMPAN / 'hf')
        os.execv(PY, [str(PY), '-W', 'ignore', __file__, *sys.argv[1:]])
    ada = {f.stem: f for f in semua()}
    baca = lambda f: json.loads(f.read_text(encoding='utf-8'))
    if pilih: berkas = [ada[i] if i in ada else sys.exit(f'{i} tidak ada') for i in pilih]
    elif perintah == 'buat': berkas = [f for f in ada.values() if (p := baca(f)).get('audio', {}).get('sidik') != sidik(p)]
    else: berkas = [f for f in ada.values() if (p := baca(f)).get('audio') and not (p.get('tinjau') or {}).get('didengar')]
    sys.exit(1 if (buat if perintah == 'buat' else cek)(berkas) else 0)

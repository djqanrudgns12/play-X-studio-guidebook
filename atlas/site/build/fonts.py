"""읽기 화면에 쓰이는 한글·라틴·문장부호만 담은 단일 가변 파생 글꼴(ui.woff2)을 만듭니다."""
import hashlib
import json
import sys
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

EXPECTED_SHA256 = '9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4'
MAX_BYTES = 360_000
INTENTIONAL_FALLBACK = {'⋮', '─', '✕', '▾'}
EXTRA_SYMBOLS = '℃₩←→×·…—‘’“”•%◀▶★☆›⌘'


def parse_args(argv):
    if len(argv) < 2:
        sys.exit('사용법: fonts.py <output_dir> [--source variable|static]')
    out = Path(argv[1]).resolve()
    source = 'variable'
    if '--source' in argv[2:]:
        idx = argv.index('--source')
        if idx + 1 >= len(argv):
            sys.exit('--source 옵션 값이 필요합니다.')
        source = argv[idx + 1]
    if source != 'variable':
        sys.exit(f'지원하지 않는 FONT_SOURCE입니다: {source} (현재는 variable 경로만 구성됨)')
    return out, source


def collect_raw_text(out: Path) -> str:
    if not sys.stdin.isatty():
        piped = sys.stdin.buffer.read().decode('utf-8', errors='replace')
        if piped:
            return piped
    parts = []
    for suffix in ('*.js', '*.html'):
        for p in out.rglob(suffix):
            if 'engines' not in p.parts and 'offline' not in p.parts:
                parts.append(p.read_text(encoding='utf-8', errors='replace'))
    return ''.join(parts)


def verify_source(src: Path) -> None:
    if not src.exists():
        sys.exit(f'원본 글꼴을 찾을 수 없습니다: {src}')
    digest = hashlib.sha256(src.read_bytes()).hexdigest()
    if digest != EXPECTED_SHA256:
        sys.exit(f'원본 글꼴 SHA-256 불일치: 기대 {EXPECTED_SHA256}, 실제 {digest}')


def rename_font_records(font: TTFont) -> None:
    instance_ps_map = {}
    for inst in font['fvar'].instances:
        if inst.postscriptNameID != 65535:
            subfam = font['name'].getDebugName(inst.subfamilyNameID) or str(int(inst.coordinates['wght']))
            clean_subfam = subfam.replace(' ', '')
            instance_ps_map[inst.postscriptNameID] = f'PXGuide-{clean_subfam}'

    for field in font['name'].names:
        nid = field.nameID
        if nid in (0, 13, 14):
            continue
        if nid in (1, 4, 16):
            new_str = 'PX Guide'
        elif nid == 3:
            new_str = '1.309;PXGD;PXGuide'
        elif nid == 6:
            new_str = 'PXGuide-Regular'
        elif nid == 25:
            new_str = 'PXGuide'
        elif nid in instance_ps_map:
            new_str = instance_ps_map[nid]
        else:
            current = field.toUnicode()
            if 'pretendard' in current.lower():
                new_str = (
                    current.replace('PretendardVariable', 'PXGuide')
                    .replace('Pretendard Variable', 'PX Guide')
                    .replace('Pretendard', 'PX Guide')
                    .replace('pretendard', 'pxguide')
                )
            else:
                continue
        field.string = new_str.encode(field.getEncoding())

    leftovers = [
        (r.nameID, r.toUnicode()[:80])
        for r in font['name'].names
        if r.nameID not in (0, 13, 14) and 'pretendard' in r.toUnicode().lower()
    ]
    if leftovers:
        sys.exit(f'OFL 예약 글꼴 이름 잔존 발견: {leftovers}')


def main() -> None:
    root = Path(__file__).resolve().parents[3]
    out, source = parse_args(sys.argv)
    src = root / 'prototype/assets/fonts/PretendardVariable.woff2'
    verify_source(src)

    raw = collect_raw_text(out)
    base_pool = (
        unicodedata.normalize('NFC', raw)
        + ''.join(chr(i) for i in range(32, 127))
        + ''.join(chr(i) for i in range(0x3131, 0x3164))
        + EXTRA_SYMBOLS
    )
    chars_list = [
        c for c in sorted(set(base_pool))
        if ord(c) >= 32 and not (0x7F <= ord(c) <= 0x9F) and unicodedata.category(c) not in ('Cf', 'Cc', 'Cs')
    ]
    chars = ''.join(chars_list)

    font = TTFont(src, recalcTimestamp=False)
    cmap = font.getBestCmap()
    missing = [
        (c, hex(ord(c)))
        for c in chars_list
        if ord(c) not in cmap and c not in INTENTIONAL_FALLBACK
    ]
    if missing:
        sys.exit(f'원본 글꼴에 없는 필수 글리프 {len(missing)}건: {missing[:30]}')

    # 중요: subset을 먼저 실행한 뒤 instancer를 호출해야 함 (역순 시 KeyError: 'uni3000' 발생)
    opts = subset.Options()
    opts.layout_features = ['kern', 'liga', 'ccmp', 'locl', 'mark', 'mkmk']
    opts.hinting = False
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 25]
    builder = subset.Subsetter(options=opts)
    builder.populate(text=chars)
    builder.subset(font)

    instancer.instantiateVariableFont(font, {'wght': (400, 400, 700)}, inplace=True)

    axes = [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in font['fvar'].axes]
    if axes != [('wght', 400, 400, 700)]:
        sys.exit(f'fvar 축 검증 실패: 기대 [(\'wght\', 400, 400, 700)], 실제 {axes}')

    inst_weights = sorted(int(round(i.coordinates['wght'])) for i in font['fvar'].instances)
    if inst_weights != [400, 500, 600, 700]:
        sys.exit(f'fvar 이름 붙은 인스턴스 검증 실패: 기대 [400, 500, 600, 700], 실제 {inst_weights}')

    rename_font_records(font)

    dest_dir = out / 'fonts'
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest = dest_dir / 'ui.woff2'
    font.flavor = 'woff2'
    font.save(dest)

    data = dest.read_bytes()
    size = len(data)
    if size > MAX_BYTES:
        sys.exit(f'ui.woff2 용량 상한 초과: {size} B > {MAX_BYTES} B')

    print(json.dumps({
        'source': source,
        'file': str(dest.relative_to(out)).replace('\\', '/'),
        'bytes': size,
        'sha256': hashlib.sha256(data).hexdigest(),
        'chars': len(chars_list),
    }, ensure_ascii=False))


if __name__ == '__main__':
    main()

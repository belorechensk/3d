#!/usr/bin/env python3
"""Локальный сервер сцены: раздаёт файлы папки (как python -m http.server) и хранит замечания.

  python3 server.py [порт]                        запустить (по умолчанию 8137), только 127.0.0.1
  python3 server.py list [--all]                  что разбирать (--all: вместе с принятыми и сделанными)
  python3 server.py mark НОМЕР СОСТОЯНИЕ [ОТВЕТ]  состояние: "новое", "в работе", "сделано"
"""
import fcntl, json, math, os, re, sys, tempfile, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))
# Настройки (можно переопределить переменными окружения)
DATA = os.environ.get('BELO_COMMENTS') or os.path.join(ROOT, 'comments.json')
REGISTRY = os.environ.get('BELO_REGISTRY') or os.path.join(ROOT, 'registry.json')

LAT0, LON0, KX, KY = 44.7607, 39.8728, 79202, 111132
STATES = ('новое', 'в работе', 'сделано')
VERDICTS = ('принят', 'на доработку', '')
MAX_BODY, MAX_TEXT, MAX_ITEMS = 64 * 1024, 4000, 2000
OBJ_ID = re.compile(r'[A-Za-z0-9_-]{1,80}')
LOCK = threading.Lock()


class Broken(Exception):
    """Файл замечаний есть, но не читается: его нельзя перезаписывать."""


class Bad(Exception):
    def __init__(self, msg, code=400):
        super().__init__(msg)
        self.code = code


def load():
    try:
        with open(DATA, encoding='utf-8-sig') as f:
            d = json.load(f)
        items, objs = d['замечания'], d.setdefault('объекты', {})
        if (not isinstance(items, list) or not isinstance(objs, dict)
                or not all(isinstance(r, dict) and 'id' in r for r in items)):
            raise ValueError('неверная структура')
        return d
    except FileNotFoundError:
        return {'версия': 1, 'замечания': [], 'объекты': {}}
    except (OSError, ValueError, KeyError, TypeError, AttributeError, RecursionError) as e:
        raise Broken(f'Файл {DATA} повреждён ({e}). Он не изменён; предыдущая копия: {DATA}.bak')


def atomic_write(path, data):
    fd, tmp = tempfile.mkstemp(prefix='.comments-', suffix='.tmp', dir=os.path.dirname(path) or '.')
    try:
        with os.fdopen(fd, 'wb') as f:
            f.write(data)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def transaction(fn):
    """Прочитать, изменить, записать под замком (и между процессами: сервер и команда mark)."""
    with LOCK, open(DATA + '.lock', 'a') as lf:
        fcntl.flock(lf, fcntl.LOCK_EX)
        doc = load()
        result, changed = fn(doc)
        if changed:
            if os.path.exists(DATA):
                with open(DATA, 'rb') as f:
                    atomic_write(DATA + '.bak', f.read())
            atomic_write(DATA, (json.dumps(doc, ensure_ascii=False, indent=1) + '\n').encode('utf-8'))
        return result


def registry():
    try:
        with open(REGISTRY, encoding='utf-8-sig') as f:
            d = json.load(f)
        return d if isinstance(d, dict) and isinstance(d.get('объекты'), list) else None
    except (OSError, ValueError, RecursionError):
        return None


def about(obj_id, point):
    """Объект реестра: названный явно или ближайший к точке."""
    objs = [o for o in (registry() or {}).get('объекты', []) if isinstance(o, dict)]
    placed = [o for o in objs if isinstance(o.get('x'), (int, float)) and isinstance(o.get('z'), (int, float))]
    if obj_id:
        o = next((o for o in objs if o.get('id') == obj_id), None)
    elif point and placed:
        o = min(placed, key=lambda o: math.hypot(o['x'] - point['x'], o['z'] - point['z']))
    else:
        o = None
    if not o:
        return None
    r = {'id': o.get('id'), 'название': o.get('название'), 'квартал': o.get('квартал')}
    if point and o in placed:
        r['расстояние_м'] = round(math.hypot(o['x'] - point['x'], o['z'] - point['z']), 1)
    return r


def num(v):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not -1e7 < v < 1e7:
        raise Bad('нужно число')
    return round(float(v), 2)


def string(v, limit, empty=False):
    if not isinstance(v, str) or len(v) > limit or (not empty and not v.strip()):
        raise Bad('неверная строка')
    # одиночные суррогаты нельзя записать в UTF-8
    return v.encode('utf-8', 'replace').decode('utf-8')


def make_record(b):
    try:
        rid = b['id']
        if not isinstance(rid, str) or not re.fullmatch(r'[A-Za-z0-9_-]{6,64}', rid):
            raise Bad('неверный id')
        obj_id = b.get('objectId')
        if obj_id is not None and not (isinstance(obj_id, str) and OBJ_ID.fullmatch(obj_id)):
            raise Bad('неверный objectId')
        # без точки можно только замечание к объекту целиком
        p = b.get('точка')
        if p is not None or not obj_id:
            p = {k: num(p[k]) for k in 'xyz'}
        cam = b.get('камера')
        if cam is not None:
            cam = {k: [num(v) for v in cam[k][:3]] for k in ('позиция', 'цель')}
            if any(len(v) != 3 for v in cam.values()):
                raise Bad('неверная камера')
        sc = b.get('сцена') or {}
        rec = {
            'id': rid, 'номер': 0,
            'время': string(b['время'], 40),
            'текст': string(b['текст'], MAX_TEXT),
            'objectId': obj_id,
            'точка': p,
            'lat': round(LAT0 - p['z'] / KY, 6) if p else None,
            'lon': round(LON0 + p['x'] / KX, 6) if p else None,
            'объект': None, 'квартал': None,
            'камера': cam,
            'сцена': {'дата': string(sc.get('дата', ''), 10, True), 'время': string(sc.get('время', ''), 5, True)},
            'состояние': b.get('состояние', 'новое'), 'принято': b.get('принято') is True,
            'ответ': string(b.get('ответ', ''), MAX_TEXT, True),
        }
    except (KeyError, TypeError, AttributeError, IndexError):
        raise Bad('не хватает полей')
    if rec['состояние'] not in STATES:
        raise Bad('неверное состояние')
    near = about(obj_id, p)
    if near:
        rec['объект'], rec['квартал'] = near, near['квартал']
    return rec


def add(body):
    rec = make_record(body)

    def fn(doc):
        items = doc['замечания']
        for r in items:
            if r['id'] == rec['id']:  # повторная отправка из браузера
                return r, False
        if len(items) >= MAX_ITEMS:
            raise Bad('слишком много замечаний', 413)
        rec['номер'] = 1 + max((r.get('номер', 0) for r in items), default=0)
        items.append(rec)
        return rec, True
    return transaction(fn)


def patch(rid, body):
    if not isinstance(body, dict) or not body or set(body) - {'состояние', 'принято', 'текст', 'ответ'}:
        raise Bad('можно менять только состояние, принято, текст, ответ')
    if 'состояние' in body and body['состояние'] not in STATES:
        raise Bad('неверное состояние')
    if 'принято' in body and not isinstance(body['принято'], bool):
        raise Bad('принято: true или false')
    for k in ('текст', 'ответ'):
        if k in body:
            body[k] = string(body[k], MAX_TEXT, k == 'ответ')

    def fn(doc):
        for r in doc['замечания']:
            if r['id'] == rid:
                r.update(body)
                return r, True
        raise Bad('нет такого замечания', 404)
    return transaction(fn)


def delete(rid):
    def fn(doc):
        for i, r in enumerate(doc['замечания']):
            if r['id'] == rid:
                del doc['замечания'][i]
                return {'ok': True}, True
        raise Bad('нет такого замечания', 404)
    return transaction(fn)


def verdict(obj_id, body):
    """Пометка «принят» / «на доработку»: лежит в файле замечаний, реестр не меняется."""
    if not OBJ_ID.fullmatch(obj_id) or not isinstance(body, dict) or body.get('статус') not in VERDICTS:
        raise Bad('статус: принят, на доработку или пусто')

    def fn(doc):
        if body['статус']:
            if len(doc['объекты']) >= MAX_ITEMS and obj_id not in doc['объекты']:
                raise Bad('слишком много пометок', 413)
            o = about(obj_id, None)
            doc['объекты'][obj_id] = {'статус': body['статус'], 'время': string(body.get('время', ''), 40, True),
                                      'название': o['название'] if o else None}
        else:
            doc['объекты'].pop(obj_id, None)
        return {'ok': True}, True
    return transaction(fn)


class Handler(SimpleHTTPRequestHandler):
    timeout = 30

    def local(self):
        port = self.server.server_address[1]
        return (f'127.0.0.1:{port}', f'localhost:{port}')

    def host_ok(self):
        # защита от чужого домена, указывающего на 127.0.0.1
        if (self.headers.get('Host') or '').lower() in self.local():
            return True
        self.reply(403, {'ошибка': 'чужой Host'})
        return False

    def origin_ok(self):
        origin = self.headers.get('Origin')
        site = self.headers.get('Sec-Fetch-Site')
        if (origin is None or origin.lower() in ['http://' + h for h in self.local()]) and site in (None, 'same-origin', 'none'):
            return True
        self.reply(403, {'ошибка': 'чужой Origin'})
        return False

    def reply(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode('utf-8', 'replace')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    def send_head(self):
        # файлы замечаний напрямую не отдаём: только через API
        # (сравнение без учёта регистра: диск Мака регистр не различает)
        name = os.path.basename(self.translate_path(self.path).rstrip('/')).lower()
        if '\0' in unquote(self.path) or name.startswith(os.path.basename(DATA).lower()) or name.startswith('.comments-'):
            self.send_error(404, 'File not found')
            return None
        return super().send_head()

    def api_path(self):
        p = urlsplit(self.path).path
        return p[len('/api/'):] if p.startswith('/api/') else None

    def do_GET(self):
        if not self.host_ok():
            return
        path = self.api_path()
        if path is None:
            return super().do_GET()
        if not self.origin_ok():
            return
        if path == 'comments':
            return self.run(lambda: transaction(lambda d: ({'замечания': d['замечания'], 'объекты': d['объекты']}, False)))
        if path == 'registry':
            d = registry()
            return self.reply(200, d) if d else self.reply(404, {'ошибка': 'реестр не найден'})
        self.reply(404, {'ошибка': 'нет такого адреса'})

    def do_HEAD(self):
        if self.host_ok():
            super().do_HEAD()

    def run(self, fn):
        try:
            self.reply(200, fn())
        except Bad as e:
            self.reply(e.code, {'ошибка': str(e)})
        except Broken as e:
            print(e, file=sys.stderr)
            self.reply(503, {'ошибка': str(e)})
        except OSError as e:
            print(e, file=sys.stderr)
            self.reply(500, {'ошибка': 'не удалось записать файл'})

    def mutate(self):
        if not self.host_ok() or not self.origin_ok():
            return
        kind, _, rid = (self.api_path() or '').partition('/')
        if (self.headers.get('Content-Type') or '').split(';')[0].strip().lower() != 'application/json':
            return self.reply(415, {'ошибка': 'только application/json'})

        def work():
            body = None
            if self.command != 'DELETE':
                try:
                    n = int(self.headers.get('Content-Length', ''))
                except ValueError:
                    raise Bad('нет Content-Length', 411)
                if not 0 < n <= MAX_BODY:
                    raise Bad('слишком большой запрос', 413)
                try:
                    body = json.loads(self.rfile.read(n).decode('utf-8'))
                except (ValueError, RecursionError):
                    raise Bad('это не JSON')
            if kind == 'comments':
                if self.command == 'POST' and not rid:
                    return add(body)
                if self.command == 'PATCH' and rid:
                    return patch(rid, body)
                if self.command == 'DELETE' and rid:
                    return delete(rid)
            if kind == 'objects' and self.command == 'POST' and rid:
                return verdict(rid, body)
            raise Bad('нет такого адреса', 404)
        self.run(work)

    do_POST = do_PATCH = do_DELETE = mutate


def cli(args):
    try:
        doc = transaction(lambda d: (d, False))
        items = doc['замечания']
        if args[0] == 'list':
            every = '--all' in args
            shown = [r for r in items if every or (r.get('состояние') != 'сделано' and not r.get('принято'))]
            objs = {k: v for k, v in doc['объекты'].items() if every or v.get('статус') == 'на доработку'}
            print(json.dumps({'замечания': shown, 'объекты': objs}, ensure_ascii=False, indent=1))
            return 0
        if len(args) < 3:
            print(__doc__)
            return 2
        key = args[1].lstrip('№')
        rec = next((r for r in items if r['id'] == key or str(r.get('номер')) == key), None)
        if not rec:
            print('нет такого замечания', file=sys.stderr)
            return 1
        body = {'состояние': args[2], 'принято': False}
        if len(args) > 3:
            body['ответ'] = args[3]
        patch(rec['id'], body)
        print('записано')
        return 0
    except (Bad, Broken) as e:
        print(e, file=sys.stderr)
        return 1


def main():
    args = sys.argv[1:]
    if args and args[0] in ('list', 'mark'):
        return cli(args)
    port = int(args[0]) if args else 8137
    srv = ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=ROOT))
    print(f'http://127.0.0.1:{port}/  замечания: {DATA}', flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == '__main__':
    sys.exit(main())

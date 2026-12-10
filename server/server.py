"""Nitro Drag — multiplayer server (WebSocket).

Xonalar (5 belgili kod), ochiq xonalar ro'yxati, 1v1 poyga sinxronlash.
Har bir o'yinchi o'z mashinasini o'zi hisoblaydi; server start vaqtini beradi,
holatlarni raqibga uzatadi va marra vaqtlariga qarab g'olibni aniqlaydi.
"""
import asyncio
import http
import json
import os
import random
import time

from websockets.asyncio.server import serve

ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
MAX_ROOMS = 300
FINISH_WAIT = 30.0     # birinchi marraga yetgandan keyin raqibni kutish (s)
RACE_LIMIT = 90.0      # poyganing eng uzun davomiyligi (s)

clients = set()
rooms = {}
_next_id = 0


def now():
    return time.monotonic()


def clean_str(v, n):
    s = str(v if v is not None else "")[:n]
    return "".join(ch for ch in s if ch not in "<>&\"'`\\\n\r\t")


def clean_car(car):
    if not isinstance(car, dict):
        return {"id": "kometa", "up": {}, "look": {}}
    up = car.get("up") if isinstance(car.get("up"), dict) else {}
    look = car.get("look") if isinstance(car.get("look"), dict) else {}
    return {
        "id": clean_str(car.get("id", "kometa"), 24),
        "up": {clean_str(k, 12): max(0, min(5, int(v))) for k, v in list(up.items())[:8] if isinstance(v, (int, float))},
        "look": {clean_str(k, 16): (clean_str(v, 24) if isinstance(v, str) else max(0, min(9, int(v))))
                 for k, v in list(look.items())[:14] if isinstance(v, (str, int, float))},
    }


class Client:
    def __init__(self, ws):
        global _next_id
        _next_id += 1
        self.ws = ws
        self.id = "p%d" % _next_id
        self.name = "Poygachi"
        self.gender = "m"
        self.avatar = {}
        self.car = {"id": "kometa", "up": {}, "look": {}}
        self.pr = 0
        self.room = None
        self.ready = False
        self.in_lobby = False
        self.tokens = 40.0
        self.t_tok = now()

    def pub(self):
        return {"id": self.id, "name": self.name, "gender": self.gender, "avatar": self.avatar,
                "car": self.car, "pr": self.pr, "ready": self.ready}

    def allow(self):
        t = now()
        self.tokens = min(40.0, self.tokens + (t - self.t_tok) * 30.0)
        self.t_tok = t
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True


class Room:
    def __init__(self, code, host, dist, public):
        self.code = code
        self.host = host
        self.players = []
        self.dist = dist
        self.public = public
        self.state = "lobby"      # lobby | race | done
        self.race_id = 0
        self.results = {}
        self.first_fin = None
        self.started = 0.0

    def info(self):
        return {"code": self.code, "dist": self.dist, "public": self.public, "state": self.state,
                "host": self.host.id if self.host else None, "players": [p.pub() for p in self.players]}

    def other(self, c):
        for p in self.players:
            if p is not c:
                return p
        return None


async def send(c, obj):
    try:
        await c.ws.send(json.dumps(obj, separators=(",", ":")))
    except Exception:
        pass


def lobby_list():
    out = []
    for r in rooms.values():
        if r.public and r.state != "race" and len(r.players) < 2 and r.players:
            h = r.players[0]
            out.append({"code": r.code, "dist": r.dist, "name": h.name, "car": h.car.get("id"), "pr": h.pr, "n": len(r.players)})
    out.sort(key=lambda x: x["code"])
    return out[:60]


async def broadcast_lobby():
    lst = lobby_list()
    msg = {"t": "rooms", "rooms": lst, "online": len(clients)}
    await asyncio.gather(*(send(c, msg) for c in list(clients) if c.in_lobby and c.room is None))


async def broadcast_room(r):
    msg = {"t": "room", "room": r.info()}
    await asyncio.gather(*(send(p, msg) for p in list(r.players)))


def new_code():
    for _ in range(200):
        code = "".join(random.choice(ALPH) for _ in range(5))
        if code not in rooms:
            return code
    return None


async def leave(c, notify=True):
    r = rooms.get(c.room) if c.room else None
    c.room = None
    c.ready = False
    if not r:
        return
    if c in r.players:
        r.players.remove(c)
    other = r.players[0] if r.players else None
    if r.state == "race" and other:
        await finish_race(r, forfeit=c)
    if not r.players:
        rooms.pop(r.code, None)
    else:
        if r.host is c:
            r.host = other
        if r.state == "race":
            r.state = "done"
        for p in r.players:
            p.ready = False
        if notify:
            await broadcast_room(r)
            await send(other, {"t": "info", "text": c.name + " xonadan chiqdi"})
    await broadcast_lobby()


async def join(c, r):
    if c.room:
        await leave(c)
    r.players.append(c)
    c.room = r.code
    c.ready = False
    c.in_lobby = False
    await broadcast_room(r)
    await broadcast_lobby()


async def start_race(r):
    r.state = "race"
    r.race_id += 1
    r.results = {}
    r.first_fin = None
    r.started = now()
    green = round(5.0 + random.random() * 0.8, 3)
    for p in r.players:
        p.ready = False
    for p in r.players:
        o = r.other(p)
        await send(p, {"t": "start", "race": r.race_id, "dist": r.dist, "green": green, "opp": o.pub() if o else None})
    asyncio.create_task(race_watchdog(r, r.race_id))


async def race_watchdog(r, race_id):
    """Raqib marraga yetmasa yoki aloqa uzilsa poygani yakunlaydi."""
    while rooms.get(r.code) is r and r.race_id == race_id and r.state == "race":
        await asyncio.sleep(1.0)
        t = now()
        if r.first_fin is not None and t - r.first_fin > FINISH_WAIT:
            await finish_race(r)
        elif t - r.started > RACE_LIMIT:
            await finish_race(r)


async def finish_race(r, forfeit=None):
    if r.state != "race":
        return
    r.state = "done"
    times = dict(r.results)
    players = [p for p in r.players if p is not forfeit]
    winner = None
    if forfeit:
        # raqib chiqib ketdi — qolgan o'yinchi yutadi (falstart qilmagan bo'lsa)
        if players and not (r.results.get(players[0].id) or {}).get("fs"):
            winner = players[0].id
    else:
        valid = [(res["total"], pid) for pid, res in r.results.items() if not res.get("fs") and res.get("total") is not None]
        fs_ids = {pid for pid, res in r.results.items() if res.get("fs")}
        if valid:
            winner = min(valid)[1]
        elif fs_ids:
            rest = [p.id for p in players if p.id not in fs_ids]
            winner = rest[0] if rest else None
    msg = {"t": "result", "race": r.race_id, "winner": winner, "times": times,
           "forfeit": forfeit.id if forfeit else None}
    await asyncio.gather(*(send(p, msg) for p in list(r.players)))


async def on_fin(c, r, m):
    if r.state != "race" or m.get("race") != r.race_id or c.id in r.results:
        return
    fs = bool(m.get("fs"))
    total = m.get("total")
    try:
        total = float(total) if total is not None else None
    except (TypeError, ValueError):
        total = None
    if total is not None and not (1.5 < total < RACE_LIMIT):
        total = None
    res = {"fs": fs, "total": None if fs else total}
    for k in ("et", "react", "top"):
        try:
            res[k] = round(float(m.get(k)), 3) if m.get(k) is not None else None
        except (TypeError, ValueError):
            res[k] = None
    r.results[c.id] = res
    other = r.other(c)
    if other:
        await send(other, {"t": "ofin", "fs": fs})
    if r.first_fin is None:
        r.first_fin = now()
    # falstart: raqib darhol yutadi; ikkalasi tugatsa — natija
    if fs or len(r.results) >= len(r.players):
        await finish_race(r)


async def handle(c, m):
    t = m.get("t")
    if t == "hello":
        c.name = clean_str(m.get("name"), 16) or "Poygachi"
        c.gender = "f" if m.get("gender") == "f" else "m"
        av = m.get("avatar") if isinstance(m.get("avatar"), dict) else {}
        c.avatar = {k: (clean_str(v, 10) if isinstance(v, str) else max(0, min(9, int(v))))
                    for k, v in list(av.items())[:6] if isinstance(v, (str, int, float))}
        c.car = clean_car(m.get("car"))
        try:
            c.pr = max(0, min(5000, int(m.get("pr", 0))))
        except (TypeError, ValueError):
            c.pr = 0
        await send(c, {"t": "welcome", "id": c.id, "online": len(clients)})
        r = rooms.get(c.room) if c.room else None
        if r and r.state != "race":
            await broadcast_room(r)
    elif t == "lobby":
        c.in_lobby = True
        await send(c, {"t": "rooms", "rooms": lobby_list(), "online": len(clients)})
    elif t == "create":
        if len(rooms) >= MAX_ROOMS:
            return await send(c, {"t": "error", "text": "Server band, keyinroq urinib ko'ring"})
        code = new_code()
        dist = 804 if m.get("dist") == 804 else 402
        r = Room(code, c, dist, bool(m.get("public", True)))
        rooms[code] = r
        await join(c, r)
    elif t == "join":
        code = clean_str(m.get("code"), 8).upper().strip()
        r = rooms.get(code)
        if not r:
            return await send(c, {"t": "error", "text": "Bunday kodli xona topilmadi"})
        if c in r.players:
            return await broadcast_room(r)
        if len(r.players) >= 2:
            return await send(c, {"t": "error", "text": "Xona to'la (2/2)"})
        if r.state == "race":
            return await send(c, {"t": "error", "text": "Bu xonada poyga ketmoqda"})
        await join(c, r)
    elif t == "leave":
        await leave(c)
        c.in_lobby = True
        await send(c, {"t": "left"})
        await send(c, {"t": "rooms", "rooms": lobby_list(), "online": len(clients)})
    elif t == "ready":
        r = rooms.get(c.room) if c.room else None
        if not r or r.state == "race":
            return
        c.ready = bool(m.get("on", True))
        await broadcast_room(r)
        if len(r.players) == 2 and all(p.ready for p in r.players):
            await start_race(r)
    elif t == "st":
        r = rooms.get(c.room) if c.room else None
        if r and r.state == "race":
            o = r.other(c)
            if o:
                st = {"t": "st"}
                for k in ("x", "v"):
                    try:
                        st[k] = round(float(m.get(k, 0)), 2)
                    except (TypeError, ValueError):
                        st[k] = 0
                st["g"] = int(m.get("g", 0)) if isinstance(m.get("g"), (int, float)) else 0
                st["n"] = bool(m.get("n"))
                st["l"] = bool(m.get("l"))
                st["c"] = bool(m.get("c"))
                await send(o, st)
    elif t == "fin":
        r = rooms.get(c.room) if c.room else None
        if r:
            await on_fin(c, r, m)
    elif t == "ping":
        await send(c, {"t": "pong", "ts": m.get("ts")})


async def handler(ws):
    c = Client(ws)
    clients.add(c)
    try:
        async for raw in ws:
            if not isinstance(raw, str) or len(raw) > 6000 or not c.allow():
                continue
            try:
                m = json.loads(raw)
            except ValueError:
                continue
            if isinstance(m, dict):
                await handle(c, m)
    except Exception:
        pass
    finally:
        clients.discard(c)
        await leave(c)


def process_request(connection, request):
    """WebSocket bo'lmagan so'rovlar (Render health check, holat) uchun javob."""
    if request.headers.get("Upgrade", "").lower() == "websocket":
        return None
    body = json.dumps({"ok": True, "online": len(clients), "rooms": len(rooms)}) + "\n"
    resp = connection.respond(http.HTTPStatus.OK, body)
    del resp.headers["Content-Type"]
    resp.headers["Content-Type"] = "application/json"
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Cache-Control"] = "no-store"
    return resp


async def main():
    port = int(os.environ.get("PORT", "8090"))
    async with serve(handler, "0.0.0.0", port, process_request=process_request,
                     max_size=8192, ping_interval=20, ping_timeout=30):
        print("Nitro Drag MP server: port", port, flush=True)
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())

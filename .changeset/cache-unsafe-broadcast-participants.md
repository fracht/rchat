---
'@rchat/server': patch
---

RoomManager.unsafeBroadcast now caches the passed participants, so sockets connecting later no longer fetch participants of that room with their own connection info

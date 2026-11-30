"""Smoke-test the local route and GLB with Python's standard library."""

from contextlib import closing
from functools import partial
from hashlib import sha256
import json
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from serve import ButterlyHandler


if __name__ == "__main__":
    handler = partial(ButterlyHandler, directory=Path(__file__).resolve().parent / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with closing(HTTPConnection("127.0.0.1", server.server_port)) as client:
                for path in ("/ghost", "/deep/lost/page"):
                    client.request("GET", path)
                    response = client.getresponse()
                    assert response.status == 404
                    assert b'id="explore-tin"' in response.read()
                client.request("GET", "/assets/kit-halloween-night-46ade4.glb")
                response = client.getresponse()
                assert response.status == 200
                checksum = sha256()
                while chunk := response.read(1 << 20):
                    checksum.update(chunk)
                assert checksum.hexdigest() == "5839e96898bcd9ac7cc4d68e5bd10e2d90f8bbb86dc79ba5601f2c64b686e1ea"
                for name in ("astronaut", "milk-character", "gingerbread", "chocolate", "glazed-donut", "donut", "cake", "birthday-cake"):
                    client.request("GET", f"/assets/{name}.glb")
                    response = client.getresponse()
                    assert response.status == 200 and response.read().startswith(b"glTF"), name
                client.request("GET", "/assets/ual-locomotion.json")
                response = client.getresponse()
                assert response.status == 200
                animations = json.loads(response.read())["clips"]
                assert {"idle", "walk", "run", "jump", "air", "land", "otherJump"} <= animations.keys()
                assert {clip["source"].split(" / ")[0] for clip in animations.values()} == {"UAL1", "UAL2"}
        finally:
            server.shutdown()

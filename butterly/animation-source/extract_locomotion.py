"""Sample joint directions from the in-place Quaternius GLBs for the game rigs."""

import bisect
import json
import math
import struct
from pathlib import Path

SOURCE = Path(__file__).resolve().parent
JOINTS = {
    "torso": ("pelvis", "neck_01"),
    "head": ("neck_01", "Head"),
    **{
        f"{part}_{side}": (f"{first}_{side}", f"{second}_{side}")
        for side in ("l", "r")
        for part, first, second in (
            ("upperArm", "upperarm", "lowerarm"),
            ("forearm", "lowerarm", "hand"),
            ("thigh", "thigh", "calf"),
            ("shin", "calf", "foot"),
            ("shoe", "foot", "ball"),
        )
    },
}
CLIPS = [
    ("UAL1", {"idle": "Idle_Loop", "walk": "Walk_Loop", "run": "Jog_Fwd_Loop",
              "jump": "Jump_Start", "air": "Jump_Loop", "land": "Jump_Land"}),
    ("UAL2", {"otherIdle": "Idle_FoldArms_Loop", "otherJump": "NinjaJump_Start"}),
]


def unit(values):
    length = math.sqrt(sum(v*v for v in values))
    return tuple(v/length for v in values)


def multiply(a, b):
    x, y, z, w = a
    i, j, k, l = b
    return (w*i+x*l+y*k-z*j, w*j-x*k+y*l+z*i,
            w*k+x*j-y*i+z*l, w*l-x*i-y*j-z*k)


def rotate(vector, quaternion):
    inverse = (*(-v for v in quaternion[:3]), quaternion[3])
    return multiply(multiply(quaternion, (*vector, 0)), inverse)[:3]


def sample(keys, values, time, rotation):
    index = bisect.bisect_right(keys, time)
    if index == 0 or index == len(keys):
        return values[0 if index == 0 else -1]
    a, b = values[index-1:index+1]
    blend = (time-keys[index-1])/(keys[index]-keys[index-1])
    if rotation and sum(x*y for x, y in zip(a, b)) < 0:
        b = tuple(-v for v in b)
    result = tuple(x+(y-x)*blend for x, y in zip(a, b))
    return unit(result) if rotation else result


def extract(pack, wanted):
    with (SOURCE/f"{pack}_Standard.glb").open("rb") as f:
        f.read(12)
        length, _ = struct.unpack("<II", f.read(8))
        data = json.loads(f.read(length))
        f.read(8)
        binary = f.read()
    nodes = data["nodes"]
    names = {node["name"]: i for i, node in enumerate(nodes)}
    parents = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
    joint_pairs = [(names[a], names[b]) for a, b in JOINTS.values()]

    def read(index):
        item = data["accessors"][index]
        view = data["bufferViews"][item["bufferView"]]
        width = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[item["type"]]
        start = view.get("byteOffset", 0) + item.get("byteOffset", 0)
        stride = view.get("byteStride", width*4)
        return [struct.unpack_from("<"+"f"*width, binary, start+i*stride) for i in range(item["count"])]

    clips = {}
    for role, name in wanted.items():
        clip = next(item for item in data["animations"] if item["name"] == name)
        channels = {}
        for channel in clip["channels"]:
            target = channel["target"]
            sampler = clip["samplers"][channel["sampler"]]
            channels[target["node"], target["path"]] = (
                [t[0] for t in read(sampler["input"])], read(sampler["output"])
            )
        duration = max(keys[-1] for keys, _ in channels.values())
        count = math.ceil(duration*30)
        frames = []
        for i in range(count+1):
            time = duration*i/count
            cache = {}

            def transform(joint):
                if joint not in cache:
                    node = nodes[joint]
                    position = node.get("translation", (0, 0, 0))
                    rotation = node.get("rotation", (0, 0, 0, 1))
                    for path in ("translation", "rotation"):
                        keys = channels.get((joint, path))
                        if keys and path == "translation":
                            position = sample(*keys, time, False)
                        if keys and path == "rotation":
                            rotation = sample(*keys, time, True)
                    if joint in parents:
                        origin, basis = transform(parents[joint])
                        position = tuple(a+b for a, b in zip(origin, rotate(position, basis)))
                        rotation = multiply(basis, rotation)
                    cache[joint] = position, rotation
                return cache[joint]

            frame = []
            for a, b in joint_pairs:
                vector = unit(tuple(end-start for start, end in zip(transform(a)[0], transform(b)[0])))
                frame.extend(round(value, 5) for value in vector)
            frames.append(frame)
        clips[role] = {"source": f"{pack} / {name}", "seconds": duration, "frames": frames}
    return clips


if __name__ == "__main__":
    result = {"joints": list(JOINTS), "clips": {}}
    for pack, names in CLIPS:
        result["clips"].update(extract(pack, names))
    path = SOURCE.parent/"dist"/"assets"/"ual-locomotion.json"
    path.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")

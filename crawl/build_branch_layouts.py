"""crawl_branch_layouts.mjs가 저장한 응답(raw/<recipe>__<branch>.txt)을
api/_data/yongga-branch-layouts.js로 정리한다.

    python crawl/build_branch_layouts.py <rawDir>

배치는 레시피와 무관하게 지점마다 같으므로, 지점별로 처음 나온 응답 하나만 쓴다.
"""
import json, sys
from pathlib import Path

RAW = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "api" / "_data" / "yongga-branch-layouts.js"
BRANCHES = json.loads((Path(__file__).parent / "yongga-sauce-catalog.json").read_text(encoding="utf-8"))["branches"]


def fix(s: str) -> str:
    """UTF-8 바이트가 cp1252로 한 번 더 읽혀 깨진 문자열을 되돌린다"""
    try:
        b = bytes(ord(c) if ord(c) < 256 else c.encode("cp1252")[0] for c in s)
        return b.decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return s


def load(f: Path):
    for line in f.read_text(encoding="utf-8").splitlines():
        if line.startswith("1:"):
            return json.loads(line[2:])
    return None


def slot(s, bottle):
    out = {"sauceId": s["sauceId"], "sauceName": fix(s["sauceName"]), "categoryId": s["categoryId"], "col": s["col"]}
    if not bottle:
        out["row"] = s.get("row") or 0
        out["size"] = s.get("size") or "normal"
    return out


data = {}
for b in BRANCHES:
    files = sorted(RAW.glob(f"*__{b['id']}.txt"))
    bars = next((x for x in map(load, files) if x is not None), None)
    if bars is None:
        print("응답 없음:", b["name"])
        continue
    data[b["id"]] = [
        {
            "locationId": l["locationId"],
            "locationName": fix(l["locationName"]),
            "maxDishCols": l.get("maxDishCols") or 0,
            "dishSlots": [slot(s, False) for s in l["dishSlots"]],
            "bottleSlots": [slot(s, True) for s in l["bottleSlots"]],
        }
        for l in bars
    ]
    print(b["name"], [l["locationName"] for l in data[b["id"]]], sum(len(l["dishSlots"]) + len(l["bottleSlots"]) for l in data[b["id"]]), "칸")

OUT.write_text(
    "// 용가훠궈 지점별 소스바 배치. crawl/build_branch_layouts.py가 생성한다 (직접 수정 X)\n"
    "// { [branchId]: BarLayout[] }  — 타입은 src/data/branches.ts 참고\n"
    f"export default {json.dumps(data, ensure_ascii=False, indent=1)}\n",
    encoding="utf-8",
)
print("→", OUT)

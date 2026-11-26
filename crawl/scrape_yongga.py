import json, re, sys, time, html, urllib.request
from pathlib import Path

D = Path(sys.argv[1])
BASE = "https://sauce.yonggakorea.com"
UA = "Mozilla/5.0 (recipe-collector)"
TASTE_LABELS = ["맵기", "얼얼함", "단짠/감칠맛", "풍미", "고수", "저칼로리", "식감"]

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")

def lines_of(doc):
    body = re.sub(r"<script.*?</script>", "\n", doc, flags=re.S)
    body = re.sub(r"<[^>]+>", "\n", body)
    return [html.unescape(l).strip() for l in body.split("\n") if l.strip()]

def between(ls, start, ends):
    try:
        i = ls.index(start) + 1
    except ValueError:
        return []
    out = []
    for l in ls[i:]:
        if any(l.startswith(e) for e in ends):
            break
        out.append(l)
    return out

# ordered unique ids, preserving list order (likes ranking)
ids = []
for p in range(1, 5):
    for m in re.findall(r"/recipes/([0-9a-f-]{36})", (D / f"list{p}.html").read_text(encoding="utf-8")):
        if m not in ids:
            ids.append(m)

results = []
for rank, rid in enumerate(ids, 1):
    url = f"{BASE}/recipes/{rid}"
    doc = get(url)
    ld = None
    for blk in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', doc, flags=re.S):
        try:
            j = json.loads(blk)
        except Exception:
            continue
        if j.get("@type") == "Recipe":
            ld = j
    ls = lines_of(doc)
    likes = None
    if "좋아요 Click!" in ls:
        v = ls[ls.index("좋아요 Click!") + 1]
        likes = int(v) if v.isdigit() else None
    ingredients = []
    for l in between(ls, "체크하면서 소스를 완성해보세요!", ["어울리는 탕", "맛 정보", "소스바의"]):
        m = re.match(r"^(.*?)\s*\((.+)\)$", l)
        ingredients.append({"name": m.group(1), "amount": m.group(2)} if m else {"name": l, "amount": None})
    soups = between(ls, "어울리는 탕 추천", ["소스바의", "맛 정보"])
    taste, cur = {}, None
    for l in between(ls, "맛 정보", ["나만의 꿀팁", '"지금 어느']):
        if l in TASTE_LABELS:
            cur = l; taste[cur] = []
        elif cur:
            taste[cur].append(l)
    tip = " ".join(between(ls, "나만의 꿀팁", ['"지금 어느'])) or None
    results.append({
        "rank": rank,
        "id": rid,
        "url": url,
        "name": ld.get("name") if ld else None,
        "author": (ld or {}).get("author", {}).get("name"),
        "description": (ld or {}).get("description"),
        "likes": likes,
        "ingredients": ingredients,
        "ingredientsRaw": (ld or {}).get("recipeIngredient"),
        "soups": soups,
        "taste": taste,
        "tip": tip,
        "image": ((ld or {}).get("image") or [None])[0],
        "datePublished": (ld or {}).get("datePublished"),
    })
    print(rank, results[-1]["name"], likes, len(ingredients), file=sys.stderr)
    time.sleep(0.7)

(D / "user_recipes.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
print(len(results))

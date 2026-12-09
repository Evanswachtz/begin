"""Inline build/app.css and build/app.js into dist/index.html (one self-contained file)
and bump the version the in-app auto-updater checks against dist/version.json."""
import json, re, time, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
site = root.parent
css = (root / "build/app.css").read_text()
js = (root / "build/app.js").read_text().replace("</script", "<\\/script")
page = site / "index.html"
s = page.read_text()
a = s.index("<style>*,:after"); b = s.index("</style>", a)
s = s[:a] + "<style>" + css + s[b:]
a = s.index("<script>(()=>{"); b = s.rindex("</script>")
s = s[:a] + "<script>" + js + s[b:]
v = str(int(time.time()))
s = re.sub(r'var V="\d+"', f'var V="{v}"', s)
page.write_text(s)
(site / "version.json").write_text(json.dumps({"v": v}))
print("built version", v)

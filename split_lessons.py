import re
from pathlib import Path

names = re.findall(r'\["([a-z-]+)", "([a-z -]+)"\]', Path("js/course.js").read_text("utf-8"))
assert len(names) == 10, "Run this inside your project folder"

def save(path, text):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, "utf-8")

def moved(target, script):
    return ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>LLM From Zero</title>\n'
            f'<script>\n{script}\n</script>\n</head>\n<body><a href="{target}">Open the page</a></body>\n</html>\n')

for number, (part, lessons) in enumerate(names, 1):
    page = Path(part, "index.html").read_text("utf-8")
    sections = re.findall(r'<section class="lesson".*?</section>', page, re.S)
    slugs = lessons.split() + ["quiz"]
    if len(sections) != len(slugs):
        print("Skipped", part, "(already split?)")
        continue

    # the new pages sit one folder deeper, so ../ becomes ../../
    top, bottom = [x.replace('"../', '"../../') for x in (page.split("<main>")[0], page.split("</main>")[1])]
    old = {}
    for section, slug in zip(sections, slugs):
        old[re.search(r'id="(.*?)"', section)[1]] = slug
        title = re.search(r"<h1>(.*?)</h1>", section, re.S)[1]
        head = re.sub(r"<title>.*?</title>", lambda m: f"<title>{title} | LLM From Zero</title>", top, flags=re.S)
        save(f"{part}/{slug}/index.html", f"{head}<main>\n{section}\n</main>{bottom}")

    # the part's own address opens its first lesson, and old # links still work
    save(f"{part}/index.html", moved(f"{slugs[0]}/index.html",
        f'const old = {old}, asked = location.hash.slice(1);\n'
        f'const name = old[asked] || ({slugs}.includes(asked) ? asked : "{slugs[0]}");\n'
        'location.replace(name + "/" + (location.protocol === "file:" ? "index.html" : ""));'))
    save(f"parts/part-{number}.html", moved(f"../{part}/index.html",
        f'location.replace("../{part}/" + (location.protocol === "file:" ? "index.html" : "") + location.hash);'))
    print("Done", part, len(slugs), "pages")
import urllib.parse
import requests
from PIL import Image

prompt = "A high-end studio commercial packshot photograph of Barrier Repair Moisturizer in a heavy frosted glass cream jar with a matte slate screw lid on a pale mint stone surface"
encoded_prompt = urllib.parse.quote(prompt)
url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=1200&height=1600&nologo=true&model=flux"

r = requests.get(url, timeout=60)
if r.status_code == 200:
    with open("scripts/test_flux_highres.jpg", "wb") as f:
        f.write(r.content)
    img = Image.open("scripts/test_flux_highres.jpg")
    print(f"High-res Flux Image: {img.size}")
else:
    print(f"Error: {r.status_code}")

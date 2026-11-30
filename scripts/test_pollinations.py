import urllib.parse
import requests

prompt = "A high-end studio commercial packshot photograph of Barrier Repair Moisturizer in a heavy frosted glass cream jar with a matte slate screw lid on a pale mint stone surface"
encoded_prompt = urllib.parse.quote(prompt)
url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=896&height=1200&nologo=true&model=flux"

print("Testing Pollinations.ai Flux generation...")
try:
    r = requests.get(url, timeout=40)
    print(f"Status: {r.status_code}, content-type: {r.headers.get('content-type')}, size: {len(r.content)}")
    if r.status_code == 200 and 'image' in r.headers.get('content-type', ''):
        with open("scripts/test_pollinations.jpg", "wb") as f:
            f.write(r.content)
        print("Successfully saved test image to scripts/test_pollinations.jpg!")
    else:
        print(f"Response: {r.text[:200]}")
except Exception as e:
    print(f"Error: {e}")

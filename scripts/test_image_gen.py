import os
import requests
import json

with open('.env.local', 'r') as f:
    for line in f:
        if line.startswith('GEMINI_API_KEY='):
            api_key = line.strip().split('=', 1)[1]

for m in ["models/gemini-3.8-flash", "models/gemini-flash-latest", "models/gemini-2.5-pro"]:
    url = f"https://generativelanguage.googleapis.com/v1beta/{m}:generateContent?key={api_key}"
    payload = {"contents": [{"parts": [{"text": "Say OK"}]}]}
    r = requests.post(url, json=payload)
    print(f"{m}: Status {r.status_code}")
    if r.status_code == 200:
        print(r.json()['candidates'][0]['content']['parts'][0]['text'].strip())

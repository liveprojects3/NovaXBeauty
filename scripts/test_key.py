import os
import requests
import json

with open('.env.local', 'r') as f:
    for line in f:
        if line.startswith('GEMINI_API_KEY='):
            api_key = line.strip().split('=', 1)[1]

url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
r = requests.get(url)
models = r.json().get('models', [])
print(f"Total models: {len(models)}")
for m in models:
    name = m.get('name')
    methods = m.get('supportedGenerationMethods', [])
    if 'image' in name.lower() or 'predict' in methods or 'generateImages' in methods:
        print(f"Model: {name}, Methods: {methods}")

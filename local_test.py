import requests, traceback

try:
    r = requests.post('http://127.0.0.1:8000/api/chat', json={'message':'Hello, this should map to prompt'}, timeout=30)
    print('STATUS', r.status_code)
    print(r.text)
except Exception:
    traceback.print_exc()

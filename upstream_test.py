import requests, traceback

try:
    r = requests.post('https://blue-spies-pump.loca.lt/ask', json={'message':'ping'}, timeout=30)
    print('STATUS', r.status_code)
    print(r.text)
except Exception:
    traceback.print_exc()

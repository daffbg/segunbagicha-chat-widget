import requests, traceback, time

url = 'https://blue-spies-pump.loca.lt/ask'

payloads = [
    {'message': 'ping'},
    {'prompt': 'ping'},
    {'input': 'ping'},
    {'text': 'ping'},
    {'question': 'ping'},
    {'query': 'ping'},
    {'inputs': 'ping'},
    {'inputs': ['ping']},
    {'messages': [{'role': 'user', 'content': 'ping'}]},
]

for p in payloads:
    try:
        print('TRYING PAYLOAD:', p)
        r = requests.post(url, json=p, timeout=30)
        print('STATUS', r.status_code)
        print(r.text[:1000])
    except Exception:
        traceback.print_exc()
    time.sleep(1)

import urllib.request
try:
    urllib.request.urlopen('http://127.0.0.1:8000/api/goals/')
except Exception as e:
    print(e.read().decode())

import asyncio
import websockets
import json

async def test():
    async with websockets.connect('ws://localhost:8000/ws') as ws:
        print('Connected!')
        request = {'action': 'start', 'prompt': 'hello'}
        await ws.send(json.dumps(request))
        while True:
            try:
                res = await asyncio.wait_for(ws.recv(), timeout=5)
                print(res)
            except Exception as e:
                print('Error or timeout:', e)
                break

asyncio.run(test())
import asyncio
import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

async def f():
    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        res = await model.generate_content_async('hello')
        print("Success:", res.text)
    except Exception as e:
        print("Error:", e)

asyncio.run(f())

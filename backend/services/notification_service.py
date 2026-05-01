import os
from dotenv import load_dotenv
from twilio.rest import Client
import logging

load_dotenv()

logger = logging.getLogger("notification_service")

# Twilio Configuration
ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
WHATSAPP_FROM = os.getenv("TWILIO_WHATSAPP_FROM")
WHATSAPP_TO = os.getenv("WHATSAPP_PHONE_NUMBER")

def send_whatsapp_message(title: str, message: str):
    """
    Sends a WhatsApp message using Twilio.
    """
    try:
        if not ACCOUNT_SID or not AUTH_TOKEN:
            logger.error("Twilio credentials not found in .env")
            return False

        client = Client(ACCOUNT_SID, AUTH_TOKEN)
        
        # Construct the body
        body = f"⏰ *easyLyf Reminder*\n\n*{title}*\n{message}"
        
        msg = client.messages.create(
            from_=f"whatsapp:{WHATSAPP_FROM}",
            body=body,
            to=f"whatsapp:{WHATSAPP_TO}"
        )
        
        logger.info(f"WhatsApp sent! SID: {msg.sid}")
        return True
    except Exception as e:
        logger.error(f"Failed to send WhatsApp: {e}")
        return False

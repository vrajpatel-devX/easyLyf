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
WHATSAPP_TO_FALLBACK = os.getenv("WHATSAPP_PHONE_NUMBER")

def send_whatsapp_message(title: str, message: str, to_number: str = None):
    """
    Sends a WhatsApp message using Twilio to the given phone number
    (falls back to WHATSAPP_PHONE_NUMBER from .env if not provided).
    """
    try:
        if not ACCOUNT_SID or not AUTH_TOKEN:
            logger.error("Twilio credentials not found in .env")
            return False

        to_number = to_number or WHATSAPP_TO_FALLBACK
        if not to_number:
            logger.error("No destination phone number available for WhatsApp message")
            return False

        client = Client(ACCOUNT_SID, AUTH_TOKEN)

        # Construct the body
        body = f"⏰ *easyLyf Reminder*\n\n*{title}*\n{message}"

        msg = client.messages.create(
            from_=f"whatsapp:{WHATSAPP_FROM}",
            body=body,
            to=f"whatsapp:{to_number}"
        )
        
        logger.info(f"WhatsApp sent! SID: {msg.sid}")
        return True
    except Exception as e:
        logger.error(f"Failed to send WhatsApp: {e}")
        return False

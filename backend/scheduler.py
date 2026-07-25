from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from datetime import datetime
import logging

from db import engine, SessionLocal
from models import Reminder
from models.user import User
from services.notification_service import send_whatsapp_message

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("scheduler")

def check_and_fire_reminders():
    """
    Checks for pending reminders that are due and sends WhatsApp notifications.
    """
    db: Session = SessionLocal()
    try:
        now = datetime.now()
        # Fetch reminders that are pending and their time has come
        due_reminders = db.query(Reminder).filter(
            Reminder.status == "pending",
            Reminder.reminder_time <= now
        ).all()

        for reminder in due_reminders:
            logger.info(f"Firing reminder: {reminder.title} (ID: {reminder.id})")
            
            # 1. Send WhatsApp to the reminder owner's own phone number
            msg = reminder.description if reminder.description else "Time for your reminder!"
            owner = db.query(User).filter(User.id == reminder.user_id).first()
            to_number = owner.phone if owner and owner.phone else None
            success = send_whatsapp_message(reminder.title, msg, to_number)
            
            if success:
                # 2. Update status in DB
                reminder.status = "sent"
                db.commit()
                logger.info(f"Reminder {reminder.id} marked as sent.")
            
    except Exception as e:
        logger.error(f"Error in scheduler: {e}")
    finally:
        db.close()

def start_scheduler():
    scheduler = BackgroundScheduler()
    # Run every 30 seconds
    scheduler.add_job(check_and_fire_reminders, 'interval', seconds=30)
    scheduler.start()
    logger.info("Background Scheduler started (checking every 30s).")

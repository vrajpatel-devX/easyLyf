"""
MongoDB Connection & Operations Service for easyLyf multi-session Chat management.
Handles:
  - New chat session creation
  - Saving messages inside dynamic sessions
  - Retrieving recent chats list
  - Searching inside chats
"""

import os
import datetime
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

# Configure dnspython to use fast public DNS to bypass slow local router/DNS timeouts
try:
    import dns.resolver
    dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
    dns.resolver.default_resolver.nameservers = ['8.8.8.8', '1.1.1.1']
    dns.resolver.default_resolver.timeout = 2.0
    dns.resolver.default_resolver.lifetime = 2.0
    print("[MongoDB Service] DNS Resolver configured to use public DNS servers (8.8.8.8, 1.1.1.1).")
except Exception as dns_err:
    print(f"[MongoDB Service] Could not configure custom DNS resolver: {dns_err}")

load_dotenv()

MONGO_API_KEY = os.getenv("MONGO_API_KEY")

_client = None
_db = None


class MongoUnavailableError(RuntimeError):
    """Raised when MongoDB cannot be reached — callers must surface this, not swallow it."""


def get_mongo_db():
    """Initializes and returns the MongoDB database instance safely."""
    global _client, _db
    if _db is None:
        if not MONGO_API_KEY:
            print("[MongoDB Service] WARNING: MONGO_API_KEY is not configured in .env.")
            return None
        try:
            # We connect using pymongo (standard synchronous, perfectly reliable for quick calls)
            _client = MongoClient(MONGO_API_KEY)
            # Default database name in connection string, fallback to 'easylyf'
            _db = _client.get_default_database("easylyf")
            print("[MongoDB Service] MongoDB Connection Successful.")
        except Exception as e:
            print(f"[MongoDB Service] Connection Error: {e}")
            return None
    return _db


# ──────────────────────── Operations ────────────────────────

def create_chat_session(title: str = "New Chat", user_id: str = "1") -> str:
    """Creates a new chat session (thread) and returns the session ID."""
    db = get_mongo_db()
    if db is None:
        raise MongoUnavailableError("MongoDB is unavailable — cannot create chat session")

    session = {
        "user_id": user_id,
        "title": title,
        "messages": [],
        "is_deleted": False,  # Soft delete flag
        "created_at": datetime.datetime.utcnow(),
        "updated_at": datetime.datetime.utcnow()
    }
    result = db["chat_sessions"].insert_one(session)
    return str(result.inserted_id)


def save_message_to_mongo(session_id: str, role: str, message: str, user_id: str = "1") -> str:
    """Appends a user or assistant message to an existing chat session.

    Returns the session_id the message was actually saved under — if the given
    session_id was invalid/stale, a new session is created and its id is returned.
    Callers MUST use the returned id for subsequent calls instead of their original one.
    """
    db = get_mongo_db()
    if db is None:
        raise MongoUnavailableError("MongoDB is unavailable — cannot save chat message")

    # Verify/clean Session ID format
    try:
        query_id = ObjectId(session_id)
    except Exception:
        # Fallback to creating a session if invalid format
        session_id = create_chat_session(title=message[:30] + "...", user_id=user_id)
        query_id = ObjectId(session_id)

    def _new_msg():
        return {
            "id": str(ObjectId()),
            "role": role,
            "content": message,
            "timestamp": datetime.datetime.utcnow()
        }

    def _push(target_id):
        return db["chat_sessions"].update_one(
            {"_id": target_id, "user_id": user_id},
            {
                "$push": {"messages": _new_msg()},
                "$set": {"updated_at": datetime.datetime.utcnow()}
            }
        )

    result = _push(query_id)

    # The id parsed fine but matched no document owned by this user — e.g. a stale
    # session_id left in the client's localStorage after the user row (and its uuid)
    # was recreated. Without this check the write silently vanishes.
    if result.matched_count == 0:
        print(f"[MongoDB Service] Session {session_id} not found for user {user_id}; creating a fresh session.")
        session_id = create_chat_session(title=message[:30] + "...", user_id=user_id)
        _push(ObjectId(session_id))

    return session_id


def get_recent_chat_sessions(user_id: str = "1", limit: int = 20) -> list[dict]:
    """Fetches a list of recent chat sessions grouped or sorted by update time."""
    db = get_mongo_db()
    if db is None:
        raise MongoUnavailableError("MongoDB is unavailable — cannot fetch chat sessions")

    # Only fetch sessions that have not been soft deleted
    sessions = db["chat_sessions"].find(
        {"user_id": user_id, "is_deleted": {"$ne": True}},
        {"title": 1, "created_at": 1, "updated_at": 1}
    ).sort("updated_at", -1).limit(limit)

    result = []
    for s in sessions:
        result.append({
            "id": str(s["_id"]),
            "title": s.get("title", "Untitled Chat"),
            "created_at": s["created_at"].isoformat() if "created_at" in s else None,
            "updated_at": s["updated_at"].isoformat() if "updated_at" in s else None,
        })
    return result


def get_session_messages(session_id: str, user_id: str = "1") -> list[dict] | None:
    """Returns the messages inside a session, or None if no such session exists for this user.

    None (not []) means "session not found" — callers should treat that as a stale
    session_id and start a fresh session rather than showing an empty thread.
    """
    db = get_mongo_db()
    if db is None:
        raise MongoUnavailableError("MongoDB is unavailable — cannot fetch session messages")

    try:
        session = db["chat_sessions"].find_one({"_id": ObjectId(session_id), "user_id": user_id})
    except Exception as e:
        print(f"[MongoDB Service] Error fetching session messages: {e}")
        return None

    if session is None:
        return None
    return session.get("messages", [])


def search_chat_messages(query_str: str, user_id: str = "1") -> list[dict]:
    """Searches across messages in all chat sessions matching the query string."""
    db = get_mongo_db()
    if db is None:
        return []
    
    # Find sessions containing the query string within the messages array
    cursor = db["chat_sessions"].find({
        "user_id": user_id,
        "is_deleted": {"$ne": True},
        "messages.content": {"$regex": query_str, "$options": "i"}
    }, {"title": 1, "messages": 1})

    matches = []
    for doc in cursor:
        for msg in doc.get("messages", []):
            if query_str.lower() in msg.get("content", "").lower():
                matches.append({
                    "session_id": str(doc["_id"]),
                    "session_title": doc.get("title", "Untitled Chat"),
                    "role": msg["role"],
                    "content": msg["content"],
                    "timestamp": msg["timestamp"].isoformat() if "timestamp" in msg else None
                })
    return matches


def update_chat_session_title(session_id: str, new_title: str, user_id: str = "1") -> bool:
    """Updates the title of a specific chat session."""
    db = get_mongo_db()
    if db is None:
        return False
    try:
        db["chat_sessions"].update_one(
            {"_id": ObjectId(session_id), "user_id": user_id},
            {"$set": {"title": new_title, "updated_at": datetime.datetime.utcnow()}}
        )
        return True
    except Exception as e:
        print(f"[MongoDB Service] Error updating session title: {e}")
        return False


def delete_chat_session(session_id: str, user_id: str = "1") -> bool:
    """Soft deletes a specific chat session by setting is_deleted = True."""
    db = get_mongo_db()
    if db is None:
        return False
    try:
        db["chat_sessions"].update_one(
            {"_id": ObjectId(session_id), "user_id": user_id},
            {"$set": {"is_deleted": True, "updated_at": datetime.datetime.utcnow()}}
        )
        print(f"[MongoDB Service] Soft deleted session {session_id} (hidden from UI but kept in database)")
        return True
    except Exception as e:
        print(f"[MongoDB Service] Error soft deleting session: {e}")
        return False


def get_user_memory(user_id: str) -> str:
    """Fetches the single, continuous memory string for a user."""
    db = get_mongo_db()
    if db is None:
        return ""
    try:
        mem_doc = db["user_memories"].find_one({"user_id": user_id})
        if mem_doc and "memory_text" in mem_doc:
            return mem_doc["memory_text"]
    except Exception as e:
        print(f"[MongoDB Service] Error fetching user memory: {e}")
    return ""


def update_user_memory(user_id: str, new_memory_text: str) -> bool:
    """Overwrites the continuous memory string for a user."""
    db = get_mongo_db()
    if db is None:
        return False
    try:
        db["user_memories"].update_one(
            {"user_id": user_id},
            {"$set": {
                "memory_text": new_memory_text,
                "updated_at": datetime.datetime.utcnow()
            }},
            upsert=True
        )
        print(f"[MongoDB Service] Updated continuous memory for user {user_id}")
        return True
    except Exception as e:
        print(f"[MongoDB Service] Error updating user memory: {e}")
        return False

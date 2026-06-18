"""
Mem0 Memory Service — Long-term memory layer for easyLyf chat.

Uses Mem0 cloud API to:
  - Store conversation turns as memories (extracted facts)
  - Retrieve relevant memories for context injection into AI prompts
  - Search memories on demand
"""

import os
from dotenv import load_dotenv

load_dotenv()

MEM0_API_KEY = os.getenv("MEM0_API_KEY")

# ──────────────────────── Mem0 Client (Lazy Init) ────────────────────────

_client = None


def _get_client():
    """Lazy-initialize the Mem0 client so import doesn't fail if key is missing."""
    global _client
    if _client is None:
        if not MEM0_API_KEY:
            print("[Memory Service] WARNING: MEM0_API_KEY not set — memory features disabled.")
            return None
        try:
            from mem0 import MemoryClient
            _client = MemoryClient(api_key=MEM0_API_KEY)
            print("[Memory Service] Mem0 client initialized successfully.")
        except Exception as e:
            print(f"[Memory Service] Failed to initialize Mem0 client: {e}")
            return None
    return _client


# ──────────────────────── Public API ────────────────────────

def add_memory(messages: list[dict], user_id: str = "user_1", metadata: dict | None = None) -> dict | None:
    """
    Store a conversation exchange in Mem0.
    Mem0 auto-extracts facts and deduplicates against existing memories.

    Args:
        messages: List of {role, content} dicts (the conversation turn).
        user_id:  Scoped user identifier.
        metadata: Optional extra metadata to attach.

    Returns:
        Mem0 response dict or None on failure.
    """
    client = _get_client()
    if not client:
        return None
    try:
        result = client.add(messages, user_id=user_id, metadata=metadata)
        print(f"[Memory Service] Stored memory for {user_id}: {result}")
        return result
    except Exception as e:
        print(f"[Memory Service] Error adding memory: {e}")
        return None


def search_memory(query: str, user_id: str = "user_1", limit: int = 5) -> list[dict]:
    """
    Semantic search across stored memories.

    Args:
        query:   Natural language search query.
        user_id: Scoped user identifier.
        limit:   Max results to return.

    Returns:
        List of memory dicts with 'memory' text and metadata.
    """
    client = _get_client()
    if not client:
        return []
    try:
        # Mem0 v2.0+ requires filters dictionary for search scoping
        results = client.search(query, filters={"user_id": user_id}, limit=limit)
        print(f"[Memory Service] Search results for {user_id}: {results}")
        return results if isinstance(results, list) else results.get("results", [])
    except Exception as e:
        print(f"[Memory Service] Error searching memory: {e}")
        return []


def get_all_memories(user_id: str = "user_1") -> list[dict]:
    """
    Fetch all stored memories for a user.

    Returns:
        List of memory dicts.
    """
    client = _get_client()
    if not client:
        return []
    try:
        # Mem0 v2.0+ requires filters dictionary for get_all scoping
        results = client.get_all(filters={"user_id": user_id})
        return results if isinstance(results, list) else results.get("results", [])
    except Exception as e:
        print(f"[Memory Service] Error fetching memories: {e}")
        return []


def delete_all_memories(user_id: str = "user_1") -> bool:
    """
    Delete all memories for a user.

    Returns:
        True on success, False on failure.
    """
    client = _get_client()
    if not client:
        return False
    try:
        client.delete_all(user_id=user_id)
        print(f"[Memory Service] Deleted all memories for {user_id}")
        return True
    except Exception as e:
        print(f"[Memory Service] Error deleting memories: {e}")
        return False


def delete_memory(memory_id: str) -> bool:
    """Delete a single memory by its ID."""
    client = _get_client()
    if not client:
        return False
    try:
        client.delete(memory_id)
        print(f"[Memory Service] Deleted memory {memory_id}")
        return True
    except Exception as e:
        print(f"[Memory Service] Error deleting memory {memory_id}: {e}")
        return False


def update_memory(memory_id: str, new_text: str) -> bool:
    """Update the text of a single memory by its ID."""
    client = _get_client()
    if not client:
        return False
    try:
        client.update(memory_id, data=new_text)
        print(f"[Memory Service] Updated memory {memory_id}")
        return True
    except Exception as e:
        print(f"[Memory Service] Error updating memory {memory_id}: {e}")
        return False

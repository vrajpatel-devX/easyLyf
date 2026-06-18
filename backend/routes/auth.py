from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta
from pydantic import BaseModel
from typing import Optional
import os

from db import get_db
from models.user import User
from schemas.auth import UserCreate, UserLogin, UserResponse, Token, ProfileResponse, ProfileUpdate
from services.auth_service import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
from services.memory_service import get_all_memories, delete_memory, update_memory, delete_all_memories

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=Token)
def register_user(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )
    print("okay")
    # Create new user
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        name=user_in.name,
        email=user_in.email,
        hashed_password=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Seed default categories for this new user
    from models import Category, FinanceCategory, PaymentMethod
    default_categories = [
        {"name": "Casual",   "color": "#3b82f6", "module": "calendar"},
        {"name": "Work",     "color": "#ef4444", "module": "calendar"},
        {"name": "Personal", "color": "#10b981", "module": "calendar"},
        {"name": "Urgent",   "color": "#f59e0b", "module": "calendar"},
        {"name": "Personal", "color": "#8b5cf6", "module": "notes"},
        {"name": "Ideas",    "color": "#22c55e", "module": "notes"},
        {"name": "Tasks",    "color": "#3b82f6", "module": "notes"},
    ]
    for cat in default_categories:
        db.add(Category(name=cat["name"], color=cat["color"], module=cat["module"], user_id=new_user.id))

    # Seed default Finance Categories
    for name in ["Food", "Transport", "Bills", "Salary", "Shopping", "Entertainment", "Other"]:
        db.add(FinanceCategory(name=name, user_id=new_user.id))

    # Seed default Payment Methods
    for name in ["UPI", "Cash", "Card", "Bank Transfer"]:
        db.add(PaymentMethod(name=name, user_id=new_user.id))

    db.commit()
    
    # Generate token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(new_user.id), "email": new_user.email},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=Token)
def login_user(user_in: UserLogin, db: Session = Depends(get_db)):
    # Authenticate user
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Generate token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email},
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=ProfileResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    """Get current user's profile."""
    return current_user


@router.put("/me", response_model=ProfileResponse)
def update_profile(
    profile_in: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update current user's profile."""
    # Update name
    if profile_in.name is not None:
        current_user.name = profile_in.name

    # Update email (check for duplicates)
    if profile_in.email is not None and profile_in.email != current_user.email:
        existing = db.query(User).filter(User.email == profile_in.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        current_user.email = profile_in.email

    # Update password (requires current password verification)
    if profile_in.new_password:
        if not profile_in.current_password:
            raise HTTPException(status_code=400, detail="Current password is required to set a new password")
        if not verify_password(profile_in.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        current_user.hashed_password = get_password_hash(profile_in.new_password)

    db.commit()
    db.refresh(current_user)
    return current_user


@router.delete("/me")
def delete_account(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete the current user's account."""
    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted successfully"}


# ──────────────────────── Memory Management ────────────────────────

class MemoryUpdateBody(BaseModel):
    text: str

@router.get("/memories")
def list_memories(current_user: User = Depends(get_current_user)):
    """Get all Mem0 memories for the current user."""
    mem_user_id = f"user_{current_user.id}"
    memories = get_all_memories(user_id=mem_user_id)
    return {"memories": memories}


@router.put("/memories/{memory_id}")
def edit_memory(memory_id: str, body: MemoryUpdateBody, current_user: User = Depends(get_current_user)):
    """Update a specific memory's text."""
    success = update_memory(memory_id, new_text=body.text)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to update memory")
    return {"message": "Memory updated"}


@router.delete("/memories/{memory_id}")
def remove_memory(memory_id: str, current_user: User = Depends(get_current_user)):
    """Delete a specific memory."""
    success = delete_memory(memory_id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to delete memory")
    return {"message": "Memory deleted"}


@router.delete("/memories")
def clear_memories(current_user: User = Depends(get_current_user)):
    """Delete ALL memories for the current user."""
    mem_user_id = f"user_{current_user.id}"
    delete_all_memories(user_id=mem_user_id)
    return {"message": "All memories cleared"}


@router.get("/memory-summary")
async def get_memory_summary(current_user: User = Depends(get_current_user)):
    """
    Use Gemini to generate a structured, categorized summary of all memories —
    similar to ChatGPT's 'Memory Summary'. Returns sections with titles and content.
    """
    try:
        import google.generativeai as genai
        from dotenv import load_dotenv
        load_dotenv()
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service unavailable: {e}")

    mem_user_id = f"user_{current_user.id}"
    memories = get_all_memories(user_id=mem_user_id)

    if not memories:
        return {"summary": [], "updated_at": None}

    # Build the raw memory text
    memory_texts = []
    for m in memories:
        text = m.get("memory") or m.get("text") or str(m)
        if text:
            memory_texts.append(f"- {text}")

    raw = "\n".join(memory_texts)

    prompt = f"""You are a memory summarizer. Below is a list of facts remembered about a user from their conversations.

Your task:
1. Group these facts into 3-6 meaningful categories (e.g. "Overview", "Work & Projects", "Personal Preferences", "Goals", "Habits & Lifestyle", "Technical Skills", etc.)
2. For each category, write 2-4 clear, natural-language sentences summarizing what is known.
3. Remove redundancies. Only include meaningful, notable things.
4. Return ONLY valid JSON in this exact structure, no markdown, no backticks:

{{
  "sections": [
    {{"title": "Overview", "content": "...2-4 sentence summary..."}},
    {{"title": "Work & Projects", "content": "..."}},
    ...
  ],
  "updated_at": "just now"
}}

Here are the raw memories:
{raw}
"""

    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.0-flash",
            generation_config={"response_mime_type": "application/json"}
        )
        response = await model.generate_content_async(prompt)
        import json
        text = ""
        if response and hasattr(response, "candidates") and response.candidates:
            for part in response.candidates[0].content.parts:
                part_dict = type(part).to_dict(part)
                if "text" in part_dict:
                    text += part_dict["text"]

        data = json.loads(text.strip())
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate summary: {e}")

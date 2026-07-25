import re
from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime

PHONE_REGEX = re.compile(r"^\+?[1-9]\d{7,14}$")

def _validate_phone(v: str) -> str:
    v = v.strip()
    if not PHONE_REGEX.fullmatch(v):
        raise ValueError("Enter a valid phone number with country code, e.g. +919876543210")
    return v

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: str

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        return _validate_phone(v)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: Optional[str] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class ProfileResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: Optional[str] = None
    is_active: bool
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        return _validate_phone(v)


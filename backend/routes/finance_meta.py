from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from db import get_db
from models import FinanceCategory, PaymentMethod, Transaction
from schemas import FinanceCategoryCreate, FinanceCategoryResponse, PaymentMethodCreate, PaymentMethodResponse

router = APIRouter(prefix="/api/finance/meta", tags=["Finance Meta"])

# --- Finance Categories ---
@router.get("/categories", response_model=List[FinanceCategoryResponse])
def get_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(FinanceCategory).filter(FinanceCategory.user_id == current_user.id).all()

@router.post("/categories", response_model=FinanceCategoryResponse)
def create_category(category: FinanceCategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing = db.query(FinanceCategory).filter(
        FinanceCategory.name == category.name,
        FinanceCategory.user_id == current_user.id
    ).first()
    if existing:
        return existing
    db_cat = FinanceCategory(**category.dict(), user_id=current_user.id)
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

@router.delete("/categories/{id}")
def delete_category(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_cat = db.query(FinanceCategory).filter(
        FinanceCategory.id == id,
        FinanceCategory.user_id == current_user.id
    ).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Category not found")
    usage = db.query(Transaction).filter(
        Transaction.category == db_cat.name,
        Transaction.user_id == current_user.id
    ).first()
    if usage:
        raise HTTPException(status_code=400, detail=f"Cannot delete '{db_cat.name}' because it is used in transactions.")
    db.delete(db_cat)
    db.commit()
    return {"message": "Category deleted"}

# --- Payment Methods ---
@router.get("/payment-methods", response_model=List[PaymentMethodResponse])
def get_payment_methods(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(PaymentMethod).filter(PaymentMethod.user_id == current_user.id).all()

@router.post("/payment-methods", response_model=PaymentMethodResponse)
def create_payment_method(pm: PaymentMethodCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    existing = db.query(PaymentMethod).filter(
        PaymentMethod.name == pm.name,
        PaymentMethod.user_id == current_user.id
    ).first()
    if existing:
        return existing
    db_pm = PaymentMethod(**pm.dict(), user_id=current_user.id)
    db.add(db_pm)
    db.commit()
    db.refresh(db_pm)
    return db_pm

@router.delete("/payment-methods/{id}")
def delete_payment_method(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_pm = db.query(PaymentMethod).filter(
        PaymentMethod.id == id,
        PaymentMethod.user_id == current_user.id
    ).first()
    if not db_pm:
        raise HTTPException(status_code=404, detail="Payment method not found")
    usage = db.query(Transaction).filter(
        Transaction.payment_method == db_pm.name,
        Transaction.user_id == current_user.id
    ).first()
    if usage:
        raise HTTPException(status_code=400, detail=f"Cannot delete '{db_pm.name}' because it is used in transactions.")
    db.delete(db_pm)
    db.commit()
    return {"message": "Payment method deleted"}

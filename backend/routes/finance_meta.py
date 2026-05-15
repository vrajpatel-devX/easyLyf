from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from db import get_db
from models import FinanceCategory, PaymentMethod, Transaction
from schemas import FinanceCategoryCreate, FinanceCategoryResponse, PaymentMethodCreate, PaymentMethodResponse

router = APIRouter(prefix="/api/finance/meta", tags=["Finance Meta"])

# --- Categories ---
@router.get("/categories", response_model=List[FinanceCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(FinanceCategory).all()

@router.post("/categories", response_model=FinanceCategoryResponse)
def create_category(category: FinanceCategoryCreate, db: Session = Depends(get_db)):
    # Check if exists
    existing = db.query(FinanceCategory).filter(FinanceCategory.name == category.name).first()
    if existing:
        return existing
    db_cat = FinanceCategory(**category.dict())
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat

@router.delete("/categories/{id}")
def delete_category(id: int, db: Session = Depends(get_db)):
    db_cat = db.query(FinanceCategory).filter(FinanceCategory.id == id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Check usage in transactions
    usage = db.query(Transaction).filter(Transaction.category == db_cat.name).first()
    if usage:
        raise HTTPException(status_code=400, detail=f"Cannot delete category '{db_cat.name}' because it is used in transactions.")
    
    db.delete(db_cat)
    db.commit()
    return {"message": "Category deleted"}

# --- Payment Methods ---
@router.get("/payment-methods", response_model=List[PaymentMethodResponse])
def get_payment_methods(db: Session = Depends(get_db)):
    return db.query(PaymentMethod).all()

@router.post("/payment-methods", response_model=PaymentMethodResponse)
def create_payment_method(pm: PaymentMethodCreate, db: Session = Depends(get_db)):
    existing = db.query(PaymentMethod).filter(PaymentMethod.name == pm.name).first()
    if existing:
        return existing
    db_pm = PaymentMethod(**pm.dict())
    db.add(db_pm)
    db.commit()
    db.refresh(db_pm)
    return db_pm

@router.delete("/payment-methods/{id}")
def delete_payment_method(id: int, db: Session = Depends(get_db)):
    db_pm = db.query(PaymentMethod).filter(PaymentMethod.id == id).first()
    if not db_pm:
        raise HTTPException(status_code=404, detail="Payment method not found")
    
    # Check usage
    usage = db.query(Transaction).filter(Transaction.payment_method == db_pm.name).first()
    if usage:
        raise HTTPException(status_code=400, detail=f"Cannot delete payment method '{db_pm.name}' because it is used in transactions.")
    
    db.delete(db_pm)
    db.commit()
    return {"message": "Payment method deleted"}

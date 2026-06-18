from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from db import get_db
from models.transaction import Transaction
from schemas.transaction import TransactionCreate, TransactionUpdate, TransactionResponse

router = APIRouter(prefix="/api/transactions", tags=["Finance"])

@router.get("/", response_model=List[TransactionResponse])
def list_transactions(
    skip: int = 0, 
    limit: int = 100, 
    type: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    if type:
        query = query.filter(Transaction.type == type)
    if category:
        query = query.filter(Transaction.category == category)
    
    return query.order_by(Transaction.transaction_date.desc()).offset(skip).limit(limit).all()

@router.post("/", response_model=TransactionResponse)
def create_transaction(transaction: TransactionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_transaction = Transaction(**transaction.dict(), user_id=current_user.id)
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

@router.get("/summary/month")
def get_monthly_summary(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Simple summary for the current month
    now = datetime.now()
    start_of_month = datetime(now.year, now.month, 1)
    
    transactions = db.query(Transaction).filter(Transaction.user_id == current_user.id, Transaction.transaction_date >= start_of_month).all()
    
    income = sum(t.amount for t in transactions if t.type == "income")
    expense = sum(t.amount for t in transactions if t.type == "expense")
    
    # Category-wise breakdown
    expense_by_category = {}
    income_by_category = {}
    for t in transactions:
        if t.type == "expense":
            cat = t.category or "Other"
            expense_by_category[cat] = expense_by_category.get(cat, 0) + t.amount
        else:
            cat = t.category or "Other"
            income_by_category[cat] = income_by_category.get(cat, 0) + t.amount
    
    # Convert to list for easier frontend mapping
    expense_list = [{"name": k, "amount": v} for k, v in expense_by_category.items()]
    expense_list.sort(key=lambda x: x["amount"], reverse=True)
    
    income_list = [{"name": k, "amount": v} for k, v in income_by_category.items()]
    income_list.sort(key=lambda x: x["amount"], reverse=True)
    
    return {
        "income": income,
        "expense": expense,
        "balance": income - expense,
        "count": len(transactions),
        "expense_by_category": expense_list,
        "income_by_category": income_list
    }

@router.get("/{transaction_id}", response_model=TransactionResponse)
def get_transaction(transaction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_transaction = db.query(Transaction).filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id).first()
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return db_transaction

@router.put("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(transaction_id: int, transaction: TransactionUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_transaction = db.query(Transaction).filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id).first()
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    for key, value in transaction.dict(exclude_unset=True).items():
        setattr(db_transaction, key, value)
    
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

@router.delete("/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_transaction = db.query(Transaction).filter(Transaction.id == transaction_id, Transaction.user_id == current_user.id).first()
    if not db_transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    db.delete(db_transaction)
    db.commit()
    return {"message": "Transaction deleted successfully"}

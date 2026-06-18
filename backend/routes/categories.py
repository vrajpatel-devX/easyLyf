from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional

from db import get_db
from models import Category, Event
from schemas import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter(prefix="/api/categories", tags=["Categories"])

@router.get("/", response_model=List[CategoryResponse])
def get_categories(module: Optional[str] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch all categories, optionally filtered by module."""
    query = db.query(Category).filter(Category.user_id == current_user.id)
    if module:
        query = query.filter(Category.module == module)
    return query.order_by(Category.created_at.asc()).all()

@router.get("/with-counts")
def get_categories_with_counts(module: Optional[str] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch categories with event counts, optionally filtered by module."""
    query = db.query(Category).filter(Category.user_id == current_user.id)
    if module:
        query = query.filter(Category.module == module)
    
    categories = query.all()
    result = []
    for cat in categories:
        count = db.query(Event).filter(Event.category_id == cat.id).count()
        result.append({
            "id": cat.id,
            "name": cat.name,
            "color": cat.color,
            "count": count
        })
    return result

@router.post("/", response_model=CategoryResponse, status_code=201)
def create_category(category: CategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new category."""
    db_category = Category(
        name=category.name,
        color=category.color,
        module=category.module or "general",
        user_id=current_user.id,
    )
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, category: CategoryUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Update an existing category."""
    db_category = db.query(Category).filter(Category.id == category_id, Category.user_id == current_user.id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    if category.name is not None:
        db_category.name = category.name
    if category.color is not None:
        db_category.color = category.color
    if category.module is not None:
        db_category.module = category.module

    db.commit()
    db.refresh(db_category)
    return db_category

@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete a category."""
    db_category = db.query(Category).filter(Category.id == category_id, Category.user_id == current_user.id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    # Unlink events or other items if necessary
    db.query(Event).filter(Event.category_id == category_id).update({"category_id": None})
    db.delete(db_category)
    db.commit()

@router.delete("/all/clear")
def clear_all_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(Category).filter(Category.user_id == current_user.id).delete(synchronize_session=False)
    db.commit()
    return {"message": "All categories cleared"}

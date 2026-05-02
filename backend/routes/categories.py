from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from db import get_db
from models import Category, Event
from schemas import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.get("/", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Fetch all categories for the current user."""
    return db.query(Category).filter(Category.user_id == 1).order_by(Category.created_at.asc()).all()


@router.post("/", response_model=CategoryResponse, status_code=201)
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    """Create a new category."""
    db_category = Category(
        name=category.name,
        color=category.color,
        user_id=1,
    )
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, category: CategoryUpdate, db: Session = Depends(get_db)):
    """Update an existing category's name or color."""
    db_category = db.query(Category).filter(Category.id == category_id, Category.user_id == 1).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    if category.name is not None:
        db_category.name = category.name
    if category.color is not None:
        db_category.color = category.color

    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Delete a category. Events using this category will have category_id set to NULL."""
    db_category = db.query(Category).filter(Category.id == category_id, Category.user_id == 1).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")

    # Unlink events from this category
    db.query(Event).filter(Event.category_id == category_id).update({"category_id": None})
    db.delete(db_category)
    db.commit()


@router.get("/with-counts")
def get_categories_with_counts(db: Session = Depends(get_db)):
    """Fetch all categories with the count of events in each."""
    categories = db.query(Category).filter(Category.user_id == 1).order_by(Category.created_at.asc()).all()

    result = []
    for cat in categories:
        count = db.query(func.count(Event.id)).filter(Event.category_id == cat.id).scalar()
        result.append({
            "id": cat.id,
            "name": cat.name,
            "color": cat.color,
            "count": count,
            "created_at": cat.created_at.isoformat() if cat.created_at else None,
        })
    return result

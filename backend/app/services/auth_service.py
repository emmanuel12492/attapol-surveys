from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from .. import models, schemas
from ..auth import verify_password, get_password_hash
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi.security import OAuth2PasswordBearer
from typing import Optional
import logging

SECRET_KEY = "ghkiengnefgeikvngvuej"  # Change this in production
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

async def get_user_by_email(db: AsyncSession, email: str):
    result = await db.execute(
        select(models.User).filter(models.User.email == email)
    )
    return result.scalar_one_or_none()

async def create_user(db: AsyncSession, user: schemas.UserCreate):
    try:
        hashed_password = get_password_hash(user.password)
        db_user = models.User(
            email=user.email,
            username=user.username,
            hashed_password=hashed_password,
            points=0
        )
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)
        
        access_token = create_access_token(db_user)
        logging.info(f"User created successfully: {db_user.username}, ID: {db_user.id}")
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": db_user.id,
                "username": db_user.username,
                "email": db_user.email,
                "points": db_user.points
            }
        }
    except Exception as e:
        await db.rollback()
        logging.error(f"Error creating user: {str(e)}")
        raise

async def authenticate_user(db: AsyncSession, username_or_email: str, password: str):
    result = await db.execute(
        select(models.User).filter(
            (models.User.email == username_or_email) | 
            (models.User.username == username_or_email)
        )
    )
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(password, user.hashed_password):
        return None
    return user

def create_access_token(user: models.User, expires_delta: Optional[timedelta] = None):
    to_encode = {
        "sub": user.email,
        "user_id": user.id,
    }
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
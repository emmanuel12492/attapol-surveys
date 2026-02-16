from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
import logging
from ..database import get_db
from .. import schemas, models
from ..services import auth_service
from ..auth import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=schemas.Token)
async def register(user: schemas.UserCreate, db: AsyncSession = Depends(get_db)):
    try:
        logging.info(f"Registration attempt for email: {user.email}, username: {user.username}")
        async with db.begin():
            db_user = await auth_service.get_user_by_email(db, user.email)
            if db_user:
                logging.warning(f"Email already registered: {user.email}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already registered"
                )
            result = await auth_service.create_user(db, user)
            logging.info(f"User registered successfully: {user.username}")
            return result
    except Exception as e:
        logging.error(f"Registration error: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/login", response_model=schemas.Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    logging.info(f"Login attempt for username: {form_data.username}")
    user = await auth_service.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        logging.warning(f"Authentication failed for username: {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    logging.info(f"Authentication successful for user: {user.username}")
    access_token = auth_service.create_access_token(user)
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Header
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import qrcode
from io import BytesIO
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'

# Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None

class Category(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    created_at: str

class SupplierCreate(BaseModel):
    name: str
    contact: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None

class Supplier(BaseModel):
    id: str
    name: str
    contact: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    created_at: str

class AssetCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category_id: str
    supplier_id: Optional[str] = None
    quantity: int
    unit_value: float
    location: Optional[str] = None
    acquisition_date: Optional[str] = None
    image_url: Optional[str] = None

class Asset(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    category_id: str
    category_name: Optional[str] = None
    supplier_id: Optional[str] = None
    supplier_name: Optional[str] = None
    quantity: int
    unit_value: float
    total_value: float
    location: Optional[str] = None
    acquisition_date: Optional[str] = None
    image_url: Optional[str] = None
    qr_code: str
    user_id: str
    created_at: str
    updated_at: str

class MovementCreate(BaseModel):
    asset_id: str
    type: str  # 'entrada' or 'saida'
    quantity: int
    description: Optional[str] = None

class Movement(BaseModel):
    id: str
    asset_id: str
    asset_name: Optional[str] = None
    type: str
    quantity: int
    description: Optional[str] = None
    user_id: str
    created_at: str

class DashboardStats(BaseModel):
    total_assets: int
    total_value: float
    total_items: int
    total_categories: int
    recent_movements: List[Movement]
    category_distribution: List[dict]

# Auth helpers
async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail='Token não fornecido')
    
    token = authorization.split(' ')[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get('user_id')
        if not user_id:
            raise HTTPException(status_code=401, detail='Token inválido')
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail='Token expirado')
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail='Token inválido')

# Auth routes
@api_router.post('/auth/register', response_model=AuthResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({'email': user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail='Email já cadastrado')
    
    hashed_pw = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt())
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        'id': user_id,
        'email': user_data.email,
        'password': hashed_pw.decode('utf-8'),
        'name': user_data.name,
        'created_at': now
    }
    
    await db.users.insert_one(user_doc)
    
    token = jwt.encode(
        {'user_id': user_id, 'exp': datetime.now(timezone.utc) + timedelta(days=30)},
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )
    
    return AuthResponse(
        token=token,
        user=UserResponse(id=user_id, email=user_data.email, name=user_data.name, created_at=now)
    )

@api_router.post('/auth/login', response_model=AuthResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({'email': credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail='Credenciais inválidas')
    
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user['password'].encode('utf-8')):
        raise HTTPException(status_code=401, detail='Credenciais inválidas')
    
    token = jwt.encode(
        {'user_id': user['id'], 'exp': datetime.now(timezone.utc) + timedelta(days=30)},
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )
    
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user['id'],
            email=user['email'],
            name=user['name'],
            created_at=user['created_at']
        )
    )

# Category routes
@api_router.post('/categories', response_model=Category)
async def create_category(data: CategoryCreate, user_id: str = Depends(get_current_user)):
    category_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    doc = {
        'id': category_id,
        'name': data.name,
        'description': data.description,
        'user_id': user_id,
        'created_at': now
    }
    
    await db.categories.insert_one(doc)
    return Category(id=category_id, name=data.name, description=data.description, created_at=now)

@api_router.get('/categories', response_model=List[Category])
async def get_categories(user_id: str = Depends(get_current_user)):
    categories = await db.categories.find({'user_id': user_id}, {'_id': 0}).to_list(1000)
    return categories

@api_router.delete('/categories/{category_id}')
async def delete_category(category_id: str, user_id: str = Depends(get_current_user)):
    result = await db.categories.delete_one({'id': category_id, 'user_id': user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail='Categoria não encontrada')
    return {'message': 'Categoria excluída'}

# Supplier routes
@api_router.post('/suppliers', response_model=Supplier)
async def create_supplier(data: SupplierCreate, user_id: str = Depends(get_current_user)):
    supplier_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    doc = {
        'id': supplier_id,
        'name': data.name,
        'contact': data.contact,
        'email': data.email,
        'phone': data.phone,
        'user_id': user_id,
        'created_at': now
    }
    
    await db.suppliers.insert_one(doc)
    return Supplier(**{k: v for k, v in doc.items() if k != 'user_id'})

@api_router.get('/suppliers', response_model=List[Supplier])
async def get_suppliers(user_id: str = Depends(get_current_user)):
    suppliers = await db.suppliers.find({'user_id': user_id}, {'_id': 0, 'user_id': 0}).to_list(1000)
    return suppliers

@api_router.delete('/suppliers/{supplier_id}')
async def delete_supplier(supplier_id: str, user_id: str = Depends(get_current_user)):
    result = await db.suppliers.delete_one({'id': supplier_id, 'user_id': user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail='Fornecedor não encontrado')
    return {'message': 'Fornecedor excluído'}

# Asset routes
@api_router.post('/assets', response_model=Asset)
async def create_asset(data: AssetCreate, user_id: str = Depends(get_current_user)):
    asset_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    # Get category name
    category = await db.categories.find_one({'id': data.category_id})
    category_name = category['name'] if category else None
    
    # Get supplier name
    supplier_name = None
    if data.supplier_id:
        supplier = await db.suppliers.find_one({'id': data.supplier_id})
        supplier_name = supplier['name'] if supplier else None
    
    total_value = data.quantity * data.unit_value
    
    doc = {
        'id': asset_id,
        'name': data.name,
        'description': data.description,
        'category_id': data.category_id,
        'category_name': category_name,
        'supplier_id': data.supplier_id,
        'supplier_name': supplier_name,
        'quantity': data.quantity,
        'unit_value': data.unit_value,
        'total_value': total_value,
        'location': data.location,
        'acquisition_date': data.acquisition_date,
        'image_url': data.image_url,
        'qr_code': asset_id,
        'user_id': user_id,
        'created_at': now,
        'updated_at': now
    }
    
    await db.assets.insert_one(doc)
    
    # Create initial movement
    movement_doc = {
        'id': str(uuid.uuid4()),
        'asset_id': asset_id,
        'asset_name': data.name,
        'type': 'entrada',
        'quantity': data.quantity,
        'description': 'Cadastro inicial',
        'user_id': user_id,
        'created_at': now
    }
    await db.movements.insert_one(movement_doc)
    
    return Asset(**doc)

@api_router.get('/assets', response_model=List[Asset])
async def get_assets(
    user_id: str = Depends(get_current_user),
    supplier_id: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None
):
    query = {'user_id': user_id}
    
    if supplier_id:
        query['supplier_id'] = supplier_id
    
    if date_from or date_to:
        query['acquisition_date'] = {}
        if date_from:
            query['acquisition_date']['$gte'] = date_from
        if date_to:
            query['acquisition_date']['$lte'] = date_to
    
    assets = await db.assets.find(query, {'_id': 0}).to_list(1000)
    return assets

@api_router.get('/assets/{asset_id}', response_model=Asset)
async def get_asset(asset_id: str, user_id: str = Depends(get_current_user)):
    asset = await db.assets.find_one({'id': asset_id, 'user_id': user_id}, {'_id': 0})
    if not asset:
        raise HTTPException(status_code=404, detail='Ativo não encontrado')
    return asset

@api_router.put('/assets/{asset_id}', response_model=Asset)
async def update_asset(asset_id: str, data: AssetCreate, user_id: str = Depends(get_current_user)):
    existing = await db.assets.find_one({'id': asset_id, 'user_id': user_id})
    if not existing:
        raise HTTPException(status_code=404, detail='Ativo não encontrado')
    
    # Get category name
    category = await db.categories.find_one({'id': data.category_id})
    category_name = category['name'] if category else None
    
    # Get supplier name
    supplier_name = None
    if data.supplier_id:
        supplier = await db.suppliers.find_one({'id': data.supplier_id})
        supplier_name = supplier['name'] if supplier else None
    
    total_value = data.quantity * data.unit_value
    now = datetime.now(timezone.utc).isoformat()
    
    # Check if quantity changed
    quantity_diff = data.quantity - existing['quantity']
    if quantity_diff != 0:
        movement_type = 'entrada' if quantity_diff > 0 else 'saida'
        movement_doc = {
            'id': str(uuid.uuid4()),
            'asset_id': asset_id,
            'asset_name': data.name,
            'type': movement_type,
            'quantity': abs(quantity_diff),
            'description': f'Ajuste de estoque ({movement_type})',
            'user_id': user_id,
            'created_at': now
        }
        await db.movements.insert_one(movement_doc)
    
    update_doc = {
        'name': data.name,
        'description': data.description,
        'category_id': data.category_id,
        'category_name': category_name,
        'supplier_id': data.supplier_id,
        'supplier_name': supplier_name,
        'quantity': data.quantity,
        'unit_value': data.unit_value,
        'total_value': total_value,
        'location': data.location,
        'acquisition_date': data.acquisition_date,
        'image_url': data.image_url,
        'updated_at': now
    }
    
    await db.assets.update_one({'id': asset_id}, {'$set': update_doc})
    
    updated_asset = await db.assets.find_one({'id': asset_id}, {'_id': 0})
    return updated_asset

@api_router.delete('/assets/{asset_id}')
async def delete_asset(asset_id: str, user_id: str = Depends(get_current_user)):
    result = await db.assets.delete_one({'id': asset_id, 'user_id': user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail='Ativo não encontrado')
    return {'message': 'Ativo excluído'}

@api_router.get('/assets/{asset_id}/qrcode')
async def get_qrcode(asset_id: str, user_id: str = Depends(get_current_user)):
    asset = await db.assets.find_one({'id': asset_id, 'user_id': user_id})
    if not asset:
        raise HTTPException(status_code=404, detail='Ativo não encontrado')
    
    qr = qrcode.QRCode(version=1, box_size=10, border=2)
    qr.add_data(asset_id)
    qr.make(fit=True)
    img = qr.make_image(fill_color='black', back_color='white')
    
    buf = BytesIO()
    img.save(buf, format='PNG')
    buf.seek(0)
    
    return StreamingResponse(buf, media_type='image/png')

class ImageUpload(BaseModel):
    image_data: str  # base64 encoded image

@api_router.post('/assets/upload-image')
async def upload_image(data: ImageUpload, user_id: str = Depends(get_current_user)):
    try:
        # Validate base64 and return as data URL
        if not data.image_data.startswith('data:image'):
            # If not a data URL, add prefix
            image_data = f"data:image/png;base64,{data.image_data}"
        else:
            image_data = data.image_data
        
        return {'image_url': image_data}
    except Exception as e:
        raise HTTPException(status_code=400, detail='Imagem inválida')

# Movement routes
@api_router.post('/movements', response_model=Movement)
async def create_movement(data: MovementCreate, user_id: str = Depends(get_current_user)):
    asset = await db.assets.find_one({'id': data.asset_id, 'user_id': user_id})
    if not asset:
        raise HTTPException(status_code=404, detail='Ativo não encontrado')
    
    # Update asset quantity
    new_quantity = asset['quantity']
    if data.type == 'entrada':
        new_quantity += data.quantity
    elif data.type == 'saida':
        new_quantity -= data.quantity
        if new_quantity < 0:
            raise HTTPException(status_code=400, detail='Quantidade insuficiente')
    else:
        raise HTTPException(status_code=400, detail='Tipo inválido')
    
    total_value = new_quantity * asset['unit_value']
    now = datetime.now(timezone.utc).isoformat()
    
    await db.assets.update_one(
        {'id': data.asset_id},
        {'$set': {'quantity': new_quantity, 'total_value': total_value, 'updated_at': now}}
    )
    
    movement_id = str(uuid.uuid4())
    movement_doc = {
        'id': movement_id,
        'asset_id': data.asset_id,
        'asset_name': asset['name'],
        'type': data.type,
        'quantity': data.quantity,
        'description': data.description,
        'user_id': user_id,
        'created_at': now
    }
    
    await db.movements.insert_one(movement_doc)
    return Movement(**movement_doc)

@api_router.get('/movements', response_model=List[Movement])
async def get_movements(user_id: str = Depends(get_current_user), limit: int = 100):
    movements = await db.movements.find({'user_id': user_id}, {'_id': 0}).sort('created_at', -1).to_list(limit)
    return movements

@api_router.get('/movements/asset/{asset_id}', response_model=List[Movement])
async def get_asset_movements(asset_id: str, user_id: str = Depends(get_current_user)):
    movements = await db.movements.find({'asset_id': asset_id, 'user_id': user_id}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return movements

# Dashboard/Reports
@api_router.get('/reports/dashboard', response_model=DashboardStats)
async def get_dashboard_stats(user_id: str = Depends(get_current_user)):
    assets = await db.assets.find({'user_id': user_id}).to_list(1000)
    categories = await db.categories.find({'user_id': user_id}).to_list(1000)
    movements = await db.movements.find({'user_id': user_id}, {'_id': 0}).sort('created_at', -1).limit(10).to_list(10)
    
    total_value = sum(asset.get('total_value', 0) for asset in assets)
    total_items = sum(asset.get('quantity', 0) for asset in assets)
    
    # Category distribution
    category_dist = {}
    for asset in assets:
        cat_name = asset.get('category_name', 'Sem categoria')
        if cat_name not in category_dist:
            category_dist[cat_name] = {'name': cat_name, 'value': 0, 'count': 0}
        category_dist[cat_name]['value'] += asset.get('total_value', 0)
        category_dist[cat_name]['count'] += 1
    
    return DashboardStats(
        total_assets=len(assets),
        total_value=total_value,
        total_items=total_items,
        total_categories=len(categories),
        recent_movements=movements,
        category_distribution=list(category_dist.values())
    )

class CostAnalysis(BaseModel):
    period: str  # month-year format
    total_cost: float
    asset_count: int
    average_cost: float

@api_router.get('/reports/cost-analysis', response_model=List[CostAnalysis])
async def get_cost_analysis(user_id: str = Depends(get_current_user)):
    assets = await db.assets.find({'user_id': user_id}).to_list(1000)
    
    # Group by acquisition month
    monthly_costs = {}
    for asset in assets:
        acq_date = asset.get('acquisition_date')
        if not acq_date:
            continue
        
        try:
            date_obj = datetime.fromisoformat(acq_date.replace('Z', '+00:00')) if isinstance(acq_date, str) else acq_date
            period = date_obj.strftime('%Y-%m')
            
            if period not in monthly_costs:
                monthly_costs[period] = {'total': 0, 'count': 0}
            
            monthly_costs[period]['total'] += asset.get('total_value', 0)
            monthly_costs[period]['count'] += 1
        except:
            continue
    
    # Convert to response format
    result = []
    for period, data in sorted(monthly_costs.items()):
        result.append(CostAnalysis(
            period=period,
            total_cost=data['total'],
            asset_count=data['count'],
            average_cost=data['total'] / data['count'] if data['count'] > 0 else 0
        ))
    
    return result


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=['*'],
    allow_headers=['*'],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event('shutdown')
async def shutdown_db_client():
    client.close()
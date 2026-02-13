import requests
import sys
from datetime import datetime
import uuid

class ItemVaultAPITester:
    def __init__(self, base_url="https://item-vault-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_ids = {
            'user_id': None,
            'category_ids': [],
            'supplier_ids': [],
            'asset_ids': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Error details: {response.json()}")
                except:
                    print(f"   Response text: {response.text}")

            return success, response.json() if response.content and response.status_code < 400 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_auth_register(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user_data = {
            "email": f"test_user_{timestamp}@itemvault.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.created_ids['user_id'] = response['user']['id']
            return True
        return False

    def test_auth_login(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_create_category(self, name, description=None):
        """Test category creation"""
        success, response = self.run_test(
            "Create Category",
            "POST",
            "categories",
            200,
            data={"name": name, "description": description}
        )
        
        if success and 'id' in response:
            self.created_ids['category_ids'].append(response['id'])
            return response['id']
        return None

    def test_get_categories(self):
        """Test get categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        return success

    def test_create_supplier(self, name, contact=None, email=None, phone=None):
        """Test supplier creation"""
        success, response = self.run_test(
            "Create Supplier",
            "POST",
            "suppliers",
            200,
            data={"name": name, "contact": contact, "email": email, "phone": phone}
        )
        
        if success and 'id' in response:
            self.created_ids['supplier_ids'].append(response['id'])
            return response['id']
        return None

    def test_get_suppliers(self):
        """Test get suppliers"""
        success, response = self.run_test(
            "Get Suppliers",
            "GET",
            "suppliers",
            200
        )
        return success

    def test_create_asset(self, name, category_id, quantity=1, unit_value=100.0, description=None, supplier_id=None, location=None):
        """Test asset creation"""
        asset_data = {
            "name": name,
            "category_id": category_id,
            "quantity": quantity,
            "unit_value": unit_value
        }
        
        if description:
            asset_data["description"] = description
        if supplier_id:
            asset_data["supplier_id"] = supplier_id
        if location:
            asset_data["location"] = location

        success, response = self.run_test(
            "Create Asset",
            "POST",
            "assets",
            200,
            data=asset_data
        )
        
        if success and 'id' in response:
            self.created_ids['asset_ids'].append(response['id'])
            return response['id']
        return None

    def test_get_assets(self):
        """Test get assets"""
        success, response = self.run_test(
            "Get Assets",
            "GET",
            "assets",
            200
        )
        return success

    def test_get_asset_detail(self, asset_id):
        """Test get single asset"""
        success, response = self.run_test(
            "Get Asset Detail",
            "GET",
            f"assets/{asset_id}",
            200
        )
        return success

    def test_update_asset(self, asset_id, updates):
        """Test asset update"""
        success, response = self.run_test(
            "Update Asset",
            "PUT",
            f"assets/{asset_id}",
            200,
            data=updates
        )
        return success

    def test_get_qr_code(self, asset_id):
        """Test QR code generation"""
        url = f"{self.base_url}/api/assets/{asset_id}/qrcode"
        headers = {'Authorization': f'Bearer {self.token}'} if self.token else {}
        
        self.tests_run += 1
        print(f"\n🔍 Testing QR Code Generation...")
        
        try:
            response = requests.get(url, headers=headers)
            success = response.status_code == 200 and response.headers.get('content-type') == 'image/png'
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}, Content-Type: {response.headers.get('content-type')}")
            else:
                print(f"❌ Failed - Status: {response.status_code}")
                
            return success
            
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_get_movements(self):
        """Test get movements"""
        success, response = self.run_test(
            "Get Movements",
            "GET",
            "movements",
            200
        )
        return success

    def test_create_movement(self, asset_id, movement_type, quantity, description=None):
        """Test movement creation"""
        movement_data = {
            "asset_id": asset_id,
            "type": movement_type,
            "quantity": quantity
        }
        
        if description:
            movement_data["description"] = description

        success, response = self.run_test(
            "Create Movement",
            "POST",
            "movements",
            200,
            data=movement_data
        )
        return success

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.run_test(
            "Dashboard Stats",
            "GET",
            "reports/dashboard",
            200
        )
        return success

def main():
    """Main test execution"""
    tester = ItemVaultAPITester()
    
    print("🚀 Starting ItemVault API Tests")
    print("=" * 50)
    
    # Test user registration and authentication
    if not tester.test_auth_register():
        print("❌ Registration failed, cannot proceed")
        return 1

    # Test basic CRUD operations
    print("\n📁 Testing Categories...")
    category_id = tester.test_create_category("Eletrônicos", "Equipamentos eletrônicos")
    if not category_id:
        print("❌ Category creation failed")
        return 1
    
    tester.test_get_categories()

    print("\n🏢 Testing Suppliers...")
    supplier_id = tester.test_create_supplier("Tech Distribuidora", "João Silva", "contato@tech.com", "(11) 99999-9999")
    if not supplier_id:
        print("❌ Supplier creation failed")
        return 1
        
    tester.test_get_suppliers()

    print("\n📦 Testing Assets...")
    asset_id = tester.test_create_asset(
        "Notebook Dell Inspiron", 
        category_id, 
        2, 
        2500.00, 
        "Notebook para desenvolvimento",
        supplier_id,
        "Escritório A - Mesa 3"
    )
    if not asset_id:
        print("❌ Asset creation failed")
        return 1

    tester.test_get_assets()
    tester.test_get_asset_detail(asset_id)

    # Test asset update
    print("\n✏️ Testing Asset Updates...")
    updated_data = {
        "name": "Notebook Dell Inspiron (Atualizado)",
        "category_id": category_id,
        "quantity": 3,
        "unit_value": 2400.00,
        "description": "Notebook atualizado"
    }
    tester.test_update_asset(asset_id, updated_data)

    # Test QR code generation
    print("\n🔲 Testing QR Code...")
    tester.test_get_qr_code(asset_id)

    # Test movements
    print("\n📋 Testing Movements...")
    tester.test_get_movements()
    tester.test_create_movement(asset_id, "entrada", 1, "Compra adicional")
    tester.test_create_movement(asset_id, "saida", 1, "Transferência para filial")

    # Test dashboard
    print("\n📊 Testing Dashboard...")
    tester.test_dashboard_stats()

    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())
import requests
import sys
import json
from datetime import datetime

class TradeASkillAPITester:
    def __init__(self, base_url="https://skillbarter-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (Expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f" - {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f" - {response.text[:100]}"

            self.log_test(name, success, details)
            
            if success:
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "testpass123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        
        if success and 'user_id' in response:
            self.user_id = response['user_id']
            self.test_email = test_user['email']
            return True
        return False

    def test_login_unverified(self):
        """Test login with unverified account (should fail)"""
        if not hasattr(self, 'test_email'):
            self.log_test("Login Unverified Account", False, "No test email available")
            return False
            
        success, response = self.run_test(
            "Login Unverified Account",
            "POST",
            "auth/login",
            403,  # Should fail with 403 for unverified account
            data={"email": self.test_email, "password": "testpass123"}
        )
        return success

    def test_categories(self):
        """Test getting skill categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        return success and isinstance(response, list)

    def test_browse_skills(self):
        """Test browsing skills"""
        success, response = self.run_test(
            "Browse Skills",
            "GET",
            "skills/browse",
            200
        )
        return success and isinstance(response, list)

    def test_browse_skills_with_filters(self):
        """Test browsing skills with filters"""
        success, response = self.run_test(
            "Browse Skills with Filters",
            "GET",
            "skills/browse?category=Programming&level=Beginner",
            200
        )
        return success and isinstance(response, list)

    def test_protected_endpoints_without_auth(self):
        """Test protected endpoints without authentication"""
        protected_endpoints = [
            ("auth/me", "GET"),
            ("dashboard/stats", "GET"),
            ("skills/offered", "GET"),
            ("skills/wanted", "GET"),
            ("exchanges", "GET"),
            ("todos", "GET")
        ]
        
        all_passed = True
        for endpoint, method in protected_endpoints:
            # Test that endpoint is protected (accepts both 401 and 403)
            url = f"{self.base_url}/api/{endpoint}"
            try:
                response = requests.get(url, headers={'Content-Type': 'application/json'}, timeout=10)
                success = response.status_code in [401, 403]
                details = f"Status: {response.status_code}"
                if not success:
                    details += " (Expected 401 or 403)"
                
                self.log_test(f"Protected {endpoint} without auth", success, details)
                if not success:
                    all_passed = False
            except Exception as e:
                self.log_test(f"Protected {endpoint} without auth", False, f"Error: {str(e)}")
                all_passed = False
        
        return all_passed

    def test_invalid_endpoints(self):
        """Test invalid endpoints"""
        success, _ = self.run_test(
            "Invalid Endpoint",
            "GET",
            "nonexistent/endpoint",
            404
        )
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Trade-A-Skill API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 50)

        # Test basic endpoints that don't require auth
        self.test_categories()
        self.test_browse_skills()
        self.test_browse_skills_with_filters()
        self.test_invalid_endpoints()
        
        # Test protected endpoints without auth
        self.test_protected_endpoints_without_auth()
        
        # Test user registration flow
        if self.test_registration():
            self.test_login_unverified()

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1

def main():
    tester = TradeASkillAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())
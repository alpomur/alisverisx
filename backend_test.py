import requests
import json
import sys
from datetime import datetime

class AlisverisXAPITester:
    def __init__(self, base_url="https://product-decision-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def log_result(self, test_name, success, status_code=None, error=None, response_data=None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            
        result = {
            "test": test_name,
            "success": success,
            "status_code": status_code,
            "error": str(error) if error else None,
            "response_sample": str(response_data)[:200] if response_data else None
        }
        self.results.append(result)
        
        status = "✅" if success else "❌"
        print(f"{status} {test_name}")
        if not success:
            print(f"   Error: {error}")
        elif status_code:
            print(f"   Status: {status_code}")

    def test_api_endpoint(self, name, method, endpoint, expected_status=200, data=None, params=None):
        """Test a single API endpoint"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            response_data = None
            
            try:
                response_data = response.json()
            except:
                response_data = response.text[:200] if response.text else None

            self.log_result(name, success, response.status_code, 
                           None if success else f"Expected {expected_status}, got {response.status_code}", 
                           response_data)
            
            return success, response_data

        except requests.exceptions.Timeout:
            self.log_result(name, False, None, "Request timeout (30s)")
            return False, {}
        except requests.exceptions.ConnectionError:
            self.log_result(name, False, None, "Connection failed - server may be down")
            return False, {}
        except Exception as e:
            self.log_result(name, False, None, f"Request error: {str(e)}")
            return False, {}

    def test_basic_endpoints(self):
        """Test basic API endpoints"""
        print("🔍 Testing Basic API Endpoints...")
        
        # Test root endpoint
        self.test_api_endpoint("API Root", "GET", "", 200)
        
        # Test health endpoint
        self.test_api_endpoint("Health Check", "GET", "health", 200)
        
        # Test languages endpoint
        success, data = self.test_api_endpoint("Languages", "GET", "languages", 200)
        if success and data:
            supported = data.get('supported', [])
            if 'tr' in supported and 'en' in supported:
                print("   ✓ Turkish and English languages supported")
            else:
                print("   ⚠️ Missing required languages (TR/EN)")

    def test_language_endpoints(self):
        """Test language-specific endpoints"""
        print("\n🔍 Testing Language Endpoints...")
        
        languages = ['tr', 'en', 'de', 'es']
        for lang in languages:
            self.test_api_endpoint(f"UI Texts ({lang.upper()})", "GET", f"lang/{lang}", 200)
            self.test_api_endpoint(f"Popular Tags ({lang.upper()})", "GET", f"tags/{lang}", 200, params={'limit': 10})
            self.test_api_endpoint(f"Recent Searches ({lang.upper()})", "GET", f"recent/{lang}", 200, params={'limit': 5})

    def test_compare_endpoint(self):
        """Test the main comparison endpoint"""
        print("\n🔍 Testing Compare Endpoint...")
        
        # Test with Turkish
        test_data = {
            "product": "iPhone 15",
            "usage": "fotoğraf çekmek için",
            "lang": "tr"
        }
        
        print("   Sending comparison request (may take 10-15 seconds due to AI processing)...")
        success, data = self.test_api_endpoint("Compare Products (Turkish)", "POST", "compare", 200, test_data)
        
        if success and data:
            # Verify response structure
            required_fields = ['id', 'slug', 'product', 'usage', 'competitors', 'comparisons', 'summary']
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                print("   ✓ Response contains all required fields")
                # Test retrieving the created page
                slug = data.get('slug')
                if slug:
                    self.test_api_endpoint("Get Created Page", "GET", f"page/tr/{slug}", 200)
            else:
                print(f"   ⚠️ Response missing fields: {missing_fields}")
        
        # Test with invalid data
        self.test_api_endpoint("Compare with Empty Product", "POST", "compare", 400, 
                             {"product": "", "usage": "test", "lang": "tr"})

    def test_error_handling(self):
        """Test error handling"""
        print("\n🔍 Testing Error Handling...")
        
        # Test non-existent page
        self.test_api_endpoint("Non-existent Page", "GET", "page/tr/non-existent-page", 404)
        
        # Test invalid language
        self.test_api_endpoint("Invalid Language", "GET", "lang/invalid", 200)  # Should default to TR
        
        # Test non-existent tag
        self.test_api_endpoint("Non-existent Tag", "GET", "tag/tr/non-existent-tag", 404)

    def run_all_tests(self):
        """Run all tests"""
        print(f"🚀 Starting AlisverisX API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 50)
        
        start_time = datetime.now()
        
        try:
            self.test_basic_endpoints()
            self.test_language_endpoints()
            self.test_compare_endpoint()
            self.test_error_handling()
        except KeyboardInterrupt:
            print("\n❌ Tests interrupted by user")
            return False
        
        end_time = datetime.now()
        duration = (end_time - start_time).total_seconds()
        
        print("\n" + "=" * 50)
        print(f"📊 Test Results Summary:")
        print(f"   Total Tests: {self.tests_run}")
        print(f"   Passed: {self.tests_passed}")
        print(f"   Failed: {self.tests_run - self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        print(f"   Duration: {duration:.1f} seconds")
        
        # Show failed tests
        failed_tests = [r for r in self.results if not r['success']]
        if failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['error']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = AlisverisXAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())
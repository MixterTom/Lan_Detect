import logging
import requests
from typing import List, Dict
from datetime import datetime

logger = logging.getLogger(__name__)


class APIClient:
    def __init__(self, endpoint: str, token: str = None):
        self.endpoint = endpoint.rstrip('/')
        self.token = token
        self.session = requests.Session()
        
        if token:
            self.session.headers.update({'Authorization': f'Bearer {token}'})

    def send_devices(self, devices: List[Dict[str, str]]) -> bool:
        if not devices:
            logger.warning("No devices to send")
            return True

        for device in devices:
            if 'timestamp' not in device or device['timestamp'] is None:
                device['timestamp'] = datetime.now().isoformat()

        url = f"{self.endpoint}/devices/scan"
        
        try:
            logger.info(f"Sending {len(devices)} devices to API")
            response = self.session.post(
                url,
                json={'devices': devices},
                timeout=10
            )
            
            if response.status_code == 200:
                logger.info("Devices sent successfully")
                return True
            else:
                logger.error(f"API error: {response.status_code} - {response.text}")
                return False
                
        except requests.exceptions.ConnectionError:
            logger.error(f"Connection error: Unable to connect to {url}")
            return False
        except requests.exceptions.Timeout:
            logger.error("Request timeout")
            return False
        except Exception as e:
            logger.error(f"Failed to send devices: {str(e)}")
            return False

    def test_connection(self) -> bool:
        try:
            health_url = self.endpoint.replace('/api', '/health')
            response = self.session.get(health_url, timeout=5)
            
            if response.status_code == 200:
                logger.info("API connection test successful")
                return True
            else:
                logger.warning(f"API health check returned: {response.status_code}")
                return False
                
        except Exception as e:
            logger.error(f"API connection test failed: {str(e)}")
            return False

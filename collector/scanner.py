import os
import sys
import json
import logging
import time
import schedule
from datetime import datetime
from dotenv import load_dotenv
from arp_scanner import ARPScanner
from nmap_scanner import NmapScanner
from api_client import APIClient

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('collector.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)


class NetworkCollector:
    def __init__(self, config_file='config.json'):
        self.config = self._load_config(config_file)
        self.api_client = APIClient(
            endpoint=self.config['api']['endpoint'],
            token=self.config['api'].get('token')
        )
        self.arp_scanner = ARPScanner(
            interface=self.config['network'].get('interface')
        )
        self.nmap_scanner = NmapScanner()

    def _load_config(self, config_file):
        if os.path.exists(config_file):
            with open(config_file, 'r') as f:
                config = json.load(f)
        else:
            config = {
                'network': {
                    'interface': os.getenv('NETWORK_INTERFACE'),
                    'subnet': os.getenv('NETWORK_SUBNET', '192.168.1.0/24')
                },
                'api': {
                    'endpoint': os.getenv('API_ENDPOINT', 'http://localhost:3000/api'),
                    'token': os.getenv('API_TOKEN', '')
                },
                'scan': {
                    'interval': int(os.getenv('SCAN_INTERVAL', 60)),
                    'methods': ['arp', 'nmap'],
                    'nmap_arguments': '-sn -T4'
                }
            }
        
        logger.info(f"Configuration loaded: {config['network']['subnet']}")
        return config

    def scan_network(self):
        logger.info("=" * 60)
        logger.info(f"Starting network scan at {datetime.now()}")
        logger.info("=" * 60)
        
        all_devices = {}
        scan_methods = self.config['scan'].get('methods', ['arp'])

        if 'arp' in scan_methods:
            try:
                arp_devices = self.arp_scanner.scan(
                    self.config['network']['subnet']
                )
                for device in arp_devices:
                    mac = device['macAddress']
                    if mac not in all_devices:
                        all_devices[mac] = device
            except Exception as e:
                logger.error(f"ARP scan failed: {str(e)}")

        if 'nmap' in scan_methods:
            try:
                nmap_devices = self.nmap_scanner.scan(
                    self.config['network']['subnet'],
                    self.config['scan'].get('nmap_arguments', '-sn -T4')
                )
                for device in nmap_devices:
                    mac = device['macAddress']
                    if mac in all_devices:
                        all_devices[mac].update({
                            k: v for k, v in device.items() 
                            if v is not None and k != 'timestamp'
                        })
                    else:
                        all_devices[mac] = device
            except Exception as e:
                logger.error(f"Nmap scan failed: {str(e)}")

        devices_list = list(all_devices.values())
        
        logger.info(f"Total devices found: {len(devices_list)}")
        
        for device in devices_list:
            logger.info(
                f"  - {device['ipAddress']:15s} | "
                f"{device['macAddress']:17s} | "
                f"{device.get('hostname', 'N/A'):20s}"
            )

        if devices_list:
            success = self.api_client.send_devices(devices_list)
            if success:
                logger.info("Scan data sent to API successfully")
            else:
                logger.error("Failed to send scan data to API")
        else:
            logger.warning("No devices found in scan")

        logger.info("=" * 60)

    def run_once(self):
        logger.info("Running single scan...")
        
        if not self.api_client.test_connection():
            logger.error("API connection test failed. Please check your configuration.")
            return False
        
        self.scan_network()
        return True

    def run_scheduled(self):
        logger.info("Starting scheduled network collector")
        logger.info(f"Network: {self.config['network']['subnet']}")
        logger.info(f"API Endpoint: {self.config['api']['endpoint']}")
        logger.info(f"Scan Interval: {self.config['scan']['interval']} seconds")
        
        if not self.api_client.test_connection():
            logger.error("API connection test failed. Exiting...")
            return

        interval = self.config['scan']['interval']
        schedule.every(interval).seconds.do(self.scan_network)

        self.scan_network()

        logger.info("Collector is running. Press Ctrl+C to stop.")
        
        try:
            while True:
                schedule.run_pending()
                time.sleep(1)
        except KeyboardInterrupt:
            logger.info("Collector stopped by user")


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='LAN IDS Network Collector')
    parser.add_argument(
        '--config',
        default='config.json',
        help='Path to configuration file'
    )
    parser.add_argument(
        '--once',
        action='store_true',
        help='Run scan once and exit'
    )
    parser.add_argument(
        '--daemon',
        action='store_true',
        help='Run as daemon with scheduled scans'
    )
    
    args = parser.parse_args()

    try:
        collector = NetworkCollector(config_file=args.config)
        
        if args.once:
            collector.run_once()
        else:
            collector.run_scheduled()
            
    except PermissionError:
        logger.error("Permission denied. This script requires administrator/root privileges.")
        sys.exit(1)
    except Exception as e:
        logger.error(f"Fatal error: {str(e)}", exc_info=True)
        sys.exit(1)


if __name__ == '__main__':
    main()

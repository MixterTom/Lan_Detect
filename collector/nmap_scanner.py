import logging
import nmap
from typing import List, Dict

logger = logging.getLogger(__name__)


class NmapScanner:
    def __init__(self):
        self.nm = nmap.PortScanner()

    def scan(self, network: str, arguments: str = "-sn -T4") -> List[Dict[str, str]]:
        logger.info(f"Starting Nmap scan on network: {network}")
        devices = []

        try:
            self.nm.scan(hosts=network, arguments=arguments)

            for host in self.nm.all_hosts():
                if self.nm[host].state() == 'up':
                    device = {
                        'ipAddress': host,
                        'macAddress': self._get_mac_address(host),
                        'hostname': self._get_hostname(host),
                        'vendor': self._get_vendor(host),
                        'timestamp': None
                    }
                    
                    if device['macAddress']:
                        devices.append(device)
                        logger.debug(f"Found device: {device['ipAddress']} - {device['macAddress']}")

            logger.info(f"Nmap scan completed. Found {len(devices)} devices")
            return devices

        except nmap.PortScannerError as e:
            logger.error(f"Nmap error: {str(e)}. Make sure nmap is installed")
            return []
        except Exception as e:
            logger.error(f"Nmap scan failed: {str(e)}")
            return []

    def _get_mac_address(self, host: str) -> str:
        try:
            if 'mac' in self.nm[host]['addresses']:
                return self.nm[host]['addresses']['mac'].upper()
        except Exception:
            pass
        return None

    def _get_hostname(self, host: str) -> str:
        try:
            hostnames = self.nm[host].hostnames()
            if hostnames and len(hostnames) > 0:
                return hostnames[0]['name']
        except Exception:
            pass
        return None

    def _get_vendor(self, host: str) -> str:
        try:
            if 'vendor' in self.nm[host]:
                vendors = self.nm[host]['vendor']
                if vendors:
                    mac = self._get_mac_address(host)
                    if mac and mac in vendors:
                        return vendors[mac]
        except Exception:
            pass
        return None

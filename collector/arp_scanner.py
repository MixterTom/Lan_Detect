import logging
from scapy.all import ARP, Ether, srp
from typing import List, Dict

logger = logging.getLogger(__name__)


class ARPScanner:
    def __init__(self, interface: str = None):
        self.interface = interface

    def scan(self, network: str, timeout: int = 3) -> List[Dict[str, str]]:
        logger.info(f"Starting ARP scan on network: {network}")
        devices = []

        try:
            arp = ARP(pdst=network)
            ether = Ether(dst="ff:ff:ff:ff:ff:ff")
            packet = ether / arp

            result = srp(packet, timeout=timeout, verbose=0, iface=self.interface)[0]

            for sent, received in result:
                device = {
                    'ipAddress': received.psrc,
                    'macAddress': received.hwsrc.upper(),
                    'timestamp': None
                }
                devices.append(device)
                logger.debug(f"Found device: {device['ipAddress']} - {device['macAddress']}")

            logger.info(f"ARP scan completed. Found {len(devices)} devices")
            return devices

        except PermissionError:
            logger.error("Permission denied. ARP scanning requires administrator/root privileges")
            return []
        except Exception as e:
            logger.error(f"ARP scan failed: {str(e)}")
            return []


def get_mac_vendor(mac_address: str) -> str:
    try:
        from scapy.all import get_if_hwaddr
        oui = mac_address.replace(':', '').replace('-', '')[:6]
        return f"Vendor-{oui}"
    except Exception:
        return "Unknown"

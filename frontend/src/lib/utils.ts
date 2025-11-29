import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return `${diffSecs} giay truoc`;
  if (diffMins < 60) return `${diffMins} phut truoc`;
  if (diffHours < 24) return `${diffHours} gio truoc`;
  if (diffDays < 7) return `${diffDays} ngay truoc`;
  
  return formatDate(date);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'PENDING':
      return 'text-yellow-600 bg-yellow-50';
    case 'APPROVED':
      return 'text-green-600 bg-green-50';
    case 'REJECTED':
      return 'text-red-600 bg-red-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

export function getEventTypeColor(eventType: string): string {
  switch (eventType) {
    case 'UNAUTHORIZED_ACCESS':
      return 'text-red-600 bg-red-50';
    case 'DEVICE_APPROVED':
      return 'text-green-600 bg-green-50';
    case 'DEVICE_REJECTED':
      return 'text-orange-600 bg-orange-50';
    case 'DEVICE_ONLINE':
      return 'text-blue-600 bg-blue-50';
    case 'DEVICE_OFFLINE':
      return 'text-gray-600 bg-gray-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

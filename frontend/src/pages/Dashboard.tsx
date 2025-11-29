import { useQuery } from '@tanstack/react-query';
import { deviceApi, eventApi } from '../lib/api';
import { Monitor, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { DeviceStatus } from '../types';

export default function Dashboard() {
  const { data: devices = [] } = useQuery({
    queryKey: ['devices'],
    queryFn: deviceApi.getAll,
    refetchInterval: 5000,
  });

  const { data: events = [] } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventApi.getAll(20),
    refetchInterval: 5000,
  });

  const stats = {
    total: devices.length,
    pending: devices.filter(d => d.status === DeviceStatus.PENDING).length,
    approved: devices.filter(d => d.status === DeviceStatus.APPROVED).length,
    rejected: devices.filter(d => d.status === DeviceStatus.REJECTED).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Tong quan he thong phat hien truy cap trai phep
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Monitor className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Tong thiet bi
                  </dt>
                  <dd className="text-3xl font-semibold text-gray-900">
                    {stats.total}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Cho phe duyet
                  </dt>
                  <dd className="text-3xl font-semibold text-yellow-600">
                    {stats.pending}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Da phe duyet
                  </dt>
                  <dd className="text-3xl font-semibold text-green-600">
                    {stats.approved}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <XCircle className="h-6 w-6 text-red-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Da tu choi
                  </dt>
                  <dd className="text-3xl font-semibold text-red-600">
                    {stats.rejected}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Su kien gan day
          </h3>
          <div className="flow-root">
            <ul className="-my-5 divide-y divide-gray-200">
              {events.slice(0, 10).map((event) => (
                <li key={event._id} className="py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {event.eventType}
                      </p>
                      <p className="text-sm text-gray-500">
                        {event.ipAddress} - {event.macAddress}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">
                        {new Date(event.timestamp).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

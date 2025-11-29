import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { deviceApi } from '../lib/api';
import { formatDate } from '../lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

export default function PendingApproval() {
  const queryClient = useQueryClient();

  const { data: devices = [], isLoading } = useQuery({
    queryKey: ['pending-devices'],
    queryFn: deviceApi.getPending,
    refetchInterval: 3000,
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => deviceApi.approve(id, 'admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-devices'] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => deviceApi.reject(id, 'admin'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-devices'] });
      queryClient.invalidateQueries({ queryKey: ['devices'] });
    },
  });

  if (isLoading) {
    return <div className="text-center py-12">Dang tai...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Cho phe duyet</h1>
        <p className="mt-1 text-sm text-gray-500">
          Cac thiet bi can duoc phe duyet hoac tu choi
        </p>
      </div>

      {devices.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <p className="text-gray-500">Khong co thiet bi nao cho phe duyet</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <ul className="divide-y divide-gray-200">
            {devices.map((device) => (
              <li key={device._id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {device.ipAddress}
                        </p>
                        <p className="text-sm text-gray-500">
                          MAC: {device.macAddress}
                        </p>
                        {device.hostname && (
                          <p className="text-sm text-gray-500">
                            Hostname: {device.hostname}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          Phat hien luc: {formatDate(device.firstSeen)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => approveMutation.mutate(device._id)}
                      disabled={approveMutation.isPending}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Phe duyet
                    </button>
                    <button
                      onClick={() => rejectMutation.mutate(device._id)}
                      disabled={rejectMutation.isPending}
                      className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Tu choi
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

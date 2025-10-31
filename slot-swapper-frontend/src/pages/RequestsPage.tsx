import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { type SwapRequest } from '../types';
import { format } from 'date-fns';

const RequestsPage = () => {
  const [incoming, setIncoming] = useState<SwapRequest[]>([]);
  const [outgoing, setOutgoing] = useState<SwapRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      // You might have one or two endpoints for this
      const [incomingRes, outgoingRes] = await Promise.all([
        api.get('/swap-request/incoming'),
        api.get('/swap-request/outgoing'),
      ]);
      setIncoming(incomingRes.data);
      setOutgoing(outgoingRes.data);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleResponse = async (requestId: string, accepted: boolean) => {
    try {
      await api.post(`/swap-response/${requestId}`, { accepted });
      fetchRequests(); // Refresh the lists
    } catch (error) {
      console.error('Failed to respond to request:', error);
    }
  };

  if (isLoading) return <p>Loading your requests...</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Incoming Requests</h2>
        <div className="space-y-4">
          {incoming.filter(req => req.status === 'PENDING').map(req => (
            <div key={req._id} className="bg-white p-4 rounded shadow-md">
              <p>
                <span className="font-bold">{req.requester.name}</span> wants to swap their{' '}
                <span className="font-semibold text-blue-600">"{req.requesterSlot.title}"</span>{' '}
                for your <span className="font-semibold text-green-600">"{req.responderSlot.title}"</span>.
              </p>
              <div className="mt-4 flex gap-4">
                <button onClick={() => handleResponse(req._id, true)} className="bg-green-500 text-white px-4 py-2 rounded">Accept</button>
                <button onClick={() => handleResponse(req._id, false)} className="bg-red-500 text-white px-4 py-2 rounded">Reject</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-4">Outgoing Requests</h2>
        <div className="space-y-4">
          {outgoing.map(req => (
            <div key={req._id} className="bg-white p-4 rounded shadow-md">
              <p>
                You requested to swap your <span className="font-semibold text-green-600">"{req.requesterSlot.title}"</span>{' '}
                for <span className="font-bold">{req.responder.name}'s</span>{' '}
                <span className="font-semibold text-blue-600">"{req.responderSlot.title}"</span>.
              </p>
              <p className="mt-2">Status: <span className="font-bold">{req.status}</span></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RequestsPage;
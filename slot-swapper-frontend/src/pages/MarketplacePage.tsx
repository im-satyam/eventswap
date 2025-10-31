import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { type Event as EventType } from '../types';
import { format } from 'date-fns';
// Note: You would need to create a SwapRequestModal component for a better UX
// For simplicity, we'll keep the logic here.

const MarketplacePage = () => {
  const [swappableSlots, setSwappableSlots] = useState<EventType[]>([]);
  const [mySlots, setMySlots] = useState<EventType[]>([]);
  const [selectedMySlot, setSelectedMySlot] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSlots = async () => {
      setIsLoading(true);
      try {
        const [swappableRes, mySlotsRes] = await Promise.all([
          api.get('/swappable-slots'),
          api.get('/events?status=SWAPPABLE'), // Fictional endpoint to get just your swappable slots
        ]);
        setSwappableSlots(swappableRes.data);
        setMySlots(mySlotsRes.data);
      } catch (error) {
        console.error('Failed to fetch slots:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSlots();
  }, []);

  const handleRequestSwap = async (theirSlotId: string) => {
    if (!selectedMySlot) {
      alert('Please select one of your swappable slots to offer!');
      return;
    }
    try {
      await api.post('/swap-request', { mySlotId: selectedMySlot, theirSlotId });
      alert('Swap request sent!');
      // Ideally, you would refresh the lists or navigate away
      window.location.reload(); // Simple refresh for now
    } catch (error) {
      console.error('Failed to send swap request:', error);
      alert('Failed to send swap request.');
    }
  };

  if (isLoading) return <p>Loading available slots...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Marketplace</h1>
      <div className="mb-6">
          <label htmlFor="my-slots" className="block mb-2 text-sm font-medium text-gray-900">Offer one of your slots:</label>
          <select 
            id="my-slots" 
            value={selectedMySlot} 
            onChange={e => setSelectedMySlot(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
          >
            <option value="">-- Select Your Slot --</option>
            {mySlots.map(slot => (
              <option key={slot._id} value={slot._id}>{slot.title} ({format(new Date(slot.startTime), 'MMM d, h:mm a')})</option>
            ))}
          </select>
        </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {swappableSlots.map(slot => (
          <div key={slot._id} className="bg-white p-4 rounded shadow-md">
            <h3 className="font-bold text-lg">{slot.title}</h3>
            <p className="text-gray-600">
              {format(new Date(slot.startTime), 'MMM d, yyyy h:mm a')} - {format(new Date(slot.endTime), 'h:mm a')}
            </p>
            <button
              onClick={() => handleRequestSwap(slot._id)}
              className="mt-4 w-full bg-indigo-500 text-white p-2 rounded hover:bg-indigo-600 disabled:bg-gray-400"
              disabled={!selectedMySlot}
            >
              Request Swap
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketplacePage;
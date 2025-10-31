import { useState, useEffect, type FormEvent } from 'react';
import { format } from 'date-fns';
import api from '../api/axiosConfig';
import { type Event as EventType } from '../types';

const DashboardPage = () => {
  const [events, setEvents] = useState<EventType[]>([]);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/events', { title, startTime, endTime });
      setTitle('');
      setStartTime('');
      setEndTime('');
      fetchEvents(); // Refresh list
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const handleStatusChange = async (eventId: string, newStatus: EventType['status']) => {
    try {
      await api.patch(`/events/${eventId}/status`, { status: newStatus });
      fetchEvents(); 
    } catch (error) {
      console.error('Failed to update event status:', error);
    }
  };

  if (isLoading) return <p>Loading your calendar...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Dashboard</h1>

    
      <div className="bg-white p-6 rounded shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-4">Create New Event</h2>
        <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="text" placeholder="Event Title" value={title} onChange={e => setTitle(e.target.value)} className="p-2 border rounded" required />
          <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} className="p-2 border rounded" required />
          <input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} className="p-2 border rounded" required />
          <button type="submit" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Add Event</button>
        </form>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">My Events</h2>
        {events.map(event => (
          <div key={event._id} className="bg-white p-4 rounded shadow-md flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg">{event.title}</h3>
              <p className="text-gray-600">
                {format(new Date(event.startTime), 'MMM d, yyyy h:mm a')} - {format(new Date(event.endTime), 'h:mm a')}
              </p>
              <span className={`px-2 py-1 text-sm rounded-full ${event.status === 'SWAPPABLE' ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-800'}`}>
                {event.status}
              </span>
            </div>
            <div>
              {event.status === 'BUSY' && (
                <button onClick={() => handleStatusChange(event._id, 'SWAPPABLE')} className="bg-green-500 text-white p-2 rounded">Make Swappable</button>
              )}
              {event.status === 'SWAPPABLE' && (
                 <button onClick={() => handleStatusChange(event._id, 'BUSY')} className="bg-yellow-500 text-white p-2 rounded">Make Busy</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
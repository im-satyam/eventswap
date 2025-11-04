import axios from "axios";
import { useEffect, useState } from "react";

const RequestsPage = () => {
  const [slots, setSlots] = useState<any[]>([]);
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Fetch all swappable slots from other users
        const slotsRes = await axios.get("http://localhost:5000/api/swappable-slots", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSlots(slotsRes.data);

        // ✅ Fetch incoming swap requests
        const incomingRes = await axios.get("http://localhost:5000/api/swap-request/incoming", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setIncoming(incomingRes.data);

        // ✅ Fetch outgoing swap requests
        const outgoingRes = await axios.get("http://localhost:5000/api/swap-request/outgoing", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOutgoing(outgoingRes.data);
      } catch (err) {
        console.error("❌ Failed to fetch swap data:", err);
      }
    };

    fetchData();
  }, [token]);

  const handleResponse = async (id: string, status: string) => {
    try {
      await axios.post(
        `http://localhost:5000/api/swap-response/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Swap request ${status}!`);
      window.location.reload();
    } catch (err) {
      console.error("❌ Error responding to swap:", err);
    }
  };

  return (
    <div className="p-6 text-white">
      <h2 className="text-2xl font-semibold mb-4">Swap Requests</h2>

      {/* Incoming Requests */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold mb-3">Incoming Requests</h3>
        {incoming.length > 0 ? (
          incoming.map((req) => (
            <div
              key={req._id}
              className="bg-gray-800 rounded-xl p-4 mb-3 flex justify-between items-center"
            >
              <div>
                <p><strong>From:</strong> {req.fromUser?.name}</p>
                <p><strong>Event:</strong> {req.fromEvent?.title}</p>
                <p><strong>Status:</strong> {req.status}</p>
              </div>
              {req.status === "PENDING" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleResponse(req._id, "accepted")}
                    className="bg-green-600 px-3 py-1 rounded-md"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleResponse(req._id, "rejected")}
                    className="bg-red-600 px-3 py-1 rounded-md"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <p className="text-gray-400">No incoming requests.</p>
        )}
      </section>

      {/* Outgoing Requests */}
      <section>
        <h3 className="text-xl font-semibold mb-3">Outgoing Requests</h3>
        {outgoing.length > 0 ? (
          outgoing.map((req) => (
            <div
              key={req._id}
              className="bg-gray-700 rounded-xl p-4 mb-3 flex justify-between items-center"
            >
              <div>
                <p><strong>To:</strong> {req.toUser?.name}</p>
                <p><strong>Event:</strong> {req.toEvent?.title}</p>
                <p><strong>Status:</strong> {req.status}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400">No outgoing requests.</p>
        )}
      </section>
    </div>
  );
};

export default RequestsPage;

import Event from "../models/eventModel.js";
import SwapRequest from "../models/swapModel.js";

export const getSwappableSlots = async (req, res) => {
  try {
    const events = await Event.find({ status: "SWAPPABLE", userId: { $ne: req.user.id } });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const requestSwap = async (req, res) => {
  try {
    const { mySlotId, theirSlotId } = req.body;
    const mySlot = await Event.findById(mySlotId);
    const theirSlot = await Event.findById(theirSlotId);

    if (!mySlot || !theirSlot || mySlot.status !== "SWAPPABLE" || theirSlot.status !== "SWAPPABLE") {
      return res.status(400).json({ message: "Invalid slots" });
    }

    const swap = await SwapRequest.create({
      requesterId: req.user.id,
      recipientId: theirSlot.userId,
      mySlotId,
      theirSlotId,
    });

    await mySlot.updateOne({ status: "SWAP_PENDING" });
    await theirSlot.updateOne({ status: "SWAP_PENDING" });
    res.json(swap);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const respondSwap = async (req, res) => {
  try {
    const { accept } = req.body;
    const swap = await SwapRequest.findById(req.params.id).populate(["mySlotId", "theirSlotId"]);

    if (!swap) return res.status(404).json({ message: "Not found" });

    if (!accept) {
      await Event.updateMany({ _id: { $in: [swap.mySlotId._id, swap.theirSlotId._id] } }, { status: "SWAPPABLE" });
      swap.status = "REJECTED";
      await swap.save();
      return res.json({ message: "Rejected" });
    }

 
    const mySlot = swap.mySlotId;
    const theirSlot = swap.theirSlotId;
    const tempUser = mySlot.userId;
    mySlot.userId = theirSlot.userId;
    theirSlot.userId = tempUser;

    await mySlot.save();
    await theirSlot.save();

    swap.status = "ACCEPTED";
    await swap.save();
    await Event.updateMany({ _id: { $in: [mySlot._id, theirSlot._id] } }, { status: "BUSY" });

    res.json({ message: "Swap completed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const getIncomingRequests = async (req, res) => {
  try {
    const incoming = await SwapRequest.find({ recipientId: req.user.id })
      .populate("mySlotId")
      .populate("theirSlotId")
      .populate("requesterId", "name email");
    res.json(incoming);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOutgoingRequests = async (req, res) => {
  try {
    const outgoing = await SwapRequest.find({ requesterId: req.user.id })
      .populate("mySlotId")
      .populate("theirSlotId")
      .populate("recipientId", "name email");
    res.json(outgoing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

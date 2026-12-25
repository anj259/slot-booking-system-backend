const supabase = require("../config/supabase");

const getSlots = async (req, res) => {
  try {
    let query = supabase
      .from("service_slots")
      .select("*")
      .order("slot_date", { ascending: true })
      .order("start_time", { ascending: true });

    if (req.query.service_id) {
      query = query.eq("service_id", req.query.service_id);
    }
    if (req.query.slot_date) {
      query = query.eq("slot_date", req.query.slot_date);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Supabase getSlots error:", error);
      return res.status(400).json({ message: error.message, error: error.message });
    }

    const slotIds = (data || []).map((s) => s.id);
    let bookedSet = new Set();

    if (slotIds.length > 0) {
      const { data: activeBookings } = await supabase
        .from("bookings")
        .select("slot_id")
        .in("slot_id", slotIds)
        .in("status", ["confirmed", "completed"]);

      bookedSet = new Set((activeBookings || []).map((b) => b.slot_id));
    }

    const slotsWithStatus = (data || []).map((slot) => ({
      ...slot,
      is_booked: bookedSet.has(slot.id),
    }));

    return res.json(slotsWithStatus);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const getSlotById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("service_slots")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({ message: "Slot not found", error: "Slot not found" });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const createSlot = async (req, res) => {
  try {
    const { service_id, slot_date, start_time, end_time } = req.body;

    if (!service_id || !slot_date || !start_time || !end_time) {
      return res.status(400).json({
        message: "service_id, slot_date, start_time, and end_time are required",
        error: "service_id, slot_date, start_time, and end_time are required",
      });
    }

    if (end_time <= start_time) {
      return res.status(400).json({
        message: "end_time must be after start_time",
        error: "end_time must be after start_time",
      });
    }

    const { data, error } = await supabase
      .from("service_slots")
      .insert([{ service_id, slot_date, start_time, end_time }])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.status(201).json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const updateSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { service_id, slot_date, start_time, end_time } = req.body;

    const updates = {};
    if (service_id !== undefined) updates.service_id = service_id;
    if (slot_date !== undefined) updates.slot_date = slot_date;
    if (start_time !== undefined) updates.start_time = start_time;
    if (end_time !== undefined) updates.end_time = end_time;

    if (updates.start_time && updates.end_time && updates.end_time <= updates.start_time) {
      return res.status(400).json({
        message: "end_time must be after start_time",
        error: "end_time must be after start_time",
      });
    }

    const { data, error } = await supabase
      .from("service_slots")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const deleteSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("service_slots").delete().eq("id", id);

    if (error) {
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.json({ message: "Slot deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

module.exports = {
  getSlots,
  getSlotById,
  createSlot,
  updateSlot,
  deleteSlot,
};

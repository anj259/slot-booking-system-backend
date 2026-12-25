const supabase = require("../config/supabase");

const VALID_STATUSES = ["confirmed", "cancelled", "completed"];

const getBookings = async (req, res) => {
  try {
    let query = supabase
      .from("bookings")
      .select(
        `
        *,
        profiles (id, full_name, email),
        services (id, name, price, duration_minutes),
        service_slots (id, slot_date, start_time, end_time)
      `
      )
      .order("created_at", { ascending: false });

    if (req.query.user_id) {
      query = query.eq("user_id", req.query.user_id);
    }
    if (req.query.status) {
      query = query.eq("status", req.query.status);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Supabase getBookings error:", error);
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("bookings")
      .select(
        `
        *,
        profiles (id, full_name, email),
        services (id, name, price, duration_minutes),
        service_slots (id, slot_date, start_time, end_time)
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({ message: "Booking not found", error: "Booking not found" });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const createBooking = async (req, res) => {
  try {
    const { user_id, service_id, slot_id, amount, status } = req.body;

    if (!user_id || !service_id || !slot_id) {
      return res.status(400).json({
        message: "user_id, service_id, and slot_id are required",
        error: "user_id, service_id, and slot_id are required",
      });
    }

    if (amount === undefined || Number(amount) < 0 || Number.isNaN(Number(amount))) {
      return res.status(400).json({
        message: "amount must be a non-negative number",
        error: "amount must be a non-negative number",
      });
    }

    const bookingStatus = status && VALID_STATUSES.includes(status) ? status : "confirmed";

    const { data, error } = await supabase
      .from("bookings")
      .insert([
        {
          user_id,
          service_id,
          slot_id,
          amount: Number(amount),
          status: bookingStatus,
        },
      ])
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "This slot is already booked",
          error: "This slot is already booked",
        });
      }
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.status(201).json(data);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${VALID_STATUSES.join(", ")}`,
        error: `status must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }

    const { data, error } = await supabase
      .from("bookings")
      .update({ status, updated_at: new Date().toISOString() })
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

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("bookings").delete().eq("id", id);

    if (error) {
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.json({ message: "Booking deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
  deleteBooking,
};

const supabase = require("../config/supabase");

const getCustomers = async (req, res) => {
  try {
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, created_at")
      .eq("role", "user")
      .order("created_at", { ascending: false });

    if (profilesError) {
      console.error("Supabase getCustomers error:", profilesError);
      return res.status(400).json({ message: profilesError.message, error: profilesError.message });
    }

    const { data: bookings, error: bookingsError } = await supabase
      .from("bookings")
      .select("user_id, amount, status, created_at");

    if (bookingsError) {
      console.error("Supabase getCustomers bookings error:", bookingsError);
    }

    const bookingMap = new Map();
    for (const b of bookings || []) {
      const current = bookingMap.get(b.user_id) || {
        totalBookings: 0,
        totalSpent: 0,
        lastBookingDate: null,
      };
      current.totalBookings += 1;
      if (b.status === "completed") {
        current.totalSpent += Number(b.amount || 0);
      }
      if (!current.lastBookingDate || b.created_at > current.lastBookingDate) {
        current.lastBookingDate = b.created_at;
      }
      bookingMap.set(b.user_id, current);
    }

    const customers = (profiles || []).map((p) => {
      const stats = bookingMap.get(p.id) || {
        totalBookings: 0,
        totalSpent: 0,
        lastBookingDate: null,
      };
      return {
        id: p.id,
        fullName: p.full_name,
        email: p.email,
        role: p.role,
        createdAt: p.created_at,
        totalBookings: stats.totalBookings,
        totalSpent: stats.totalSpent,
        lastBookingDate: stats.lastBookingDate,
      };
    });

    return res.json(customers);
  } catch (err) {
    return res.status(500).json({ message: err.message, error: err.message });
  }
};

module.exports = {
  getCustomers,
};

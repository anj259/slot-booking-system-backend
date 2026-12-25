const supabase = require("../config/supabase");

const getServices = async (req, res) => {
  try {
    let query = supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: false });

    if (req.query.active === "true") {
      query = query.eq("is_active", true);
    } else if (req.query.active === "false") {
      query = query.eq("is_active", false);
    }

    const { data, error } = await query;
    if (error) {
      console.error("Supabase getServices error:", error);
      return res.status(400).json({ message: error.message, error: error.message });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({ error: "Service not found" });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const createService = async (req, res) => {
  try {
    const { name, description, price, duration_minutes, is_active } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Service name is required" });
    }
    if (price === undefined || Number(price) < 0 || Number.isNaN(Number(price))) {
      return res.status(400).json({ error: "Price must be a non-negative number" });
    }
    if (
      duration_minutes === undefined ||
      !Number.isInteger(Number(duration_minutes)) ||
      Number(duration_minutes) <= 0
    ) {
      return res.status(400).json({ error: "Duration must be a positive integer" });
    }

    const { data, error } = await supabase
      .from("services")
      .insert([
        {
          name: name.trim(),
          description: description ?? null,
          price: Number(price),
          duration_minutes: Number(duration_minutes),
          is_active: is_active !== undefined ? Boolean(is_active) : true,
        },
      ])
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, duration_minutes, is_active } = req.body;

    const updates = {};
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ error: "Service name cannot be empty" });
      }
      updates.name = name.trim();
    }
    if (description !== undefined) {
      updates.description = description;
    }
    if (price !== undefined) {
      if (Number(price) < 0 || Number.isNaN(Number(price))) {
        return res.status(400).json({ error: "Price must be a non-negative number" });
      }
      updates.price = Number(price);
    }
    if (duration_minutes !== undefined) {
      if (!Number.isInteger(Number(duration_minutes)) || Number(duration_minutes) <= 0) {
        return res.status(400).json({ error: "Duration must be a positive integer" });
      }
      updates.duration_minutes = Number(duration_minutes);
    }
    if (is_active !== undefined) {
      updates.is_active = Boolean(is_active);
    }

    const { data, error } = await supabase
      .from("services")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const toggleServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    let nextStatus = req.body?.is_active;

    if (typeof nextStatus !== "boolean") {
      const { data: existing, error: fetchError } = await supabase
        .from("services")
        .select("is_active")
        .eq("id", id)
        .single();

      if (fetchError || !existing) {
        return res.status(404).json({ error: "Service not found" });
      }
      nextStatus = !existing.is_active;
    }

    const { data, error } = await supabase
      .from("services")
      .update({ is_active: nextStatus })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from("services").delete().eq("id", id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.json({ message: "Service deleted successfully" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  toggleServiceStatus,
  deleteService,
};

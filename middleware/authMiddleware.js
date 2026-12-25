const { createClient } = require("@supabase/supabase-js");
const supabase = require("../config/supabase");

const authClient = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

const verifyToken = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const { data, error } =
            await authClient.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        req.user = data.user;
        next();

    } catch (error) {
        res.status(401).json({
            message: "Authentication failed"
        });
    }
};

const requireAdmin = async (req, res, next) => {
    const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", req.user.id)
        .single();

    if (error || data?.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }

    next();
};

module.exports = { verifyToken, requireAdmin };
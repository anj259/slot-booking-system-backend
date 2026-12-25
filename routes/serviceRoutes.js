const express = require("express");
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  toggleServiceStatus,
  deleteService,
} = require("../controllers/serviceController");

const router = express.Router();

router.get("/", getServices);
router.get("/:id", getServiceById);
router.post("/", createService);
router.put("/:id", updateService);
router.patch("/:id/status", toggleServiceStatus);
router.delete("/:id", deleteService);

module.exports = router;

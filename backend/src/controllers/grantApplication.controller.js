
const {
  calculateGrantApplication: calculateGrantApplicationService
} = require("../services/grantApplication.service");

function calculateGrantApplication(req, res) {
  try {
    const result = calculateGrantApplicationService(req.body || {});

    const { isSimulated, ...data } = result;

    return res.status(200).json({
      success: true,
      isSimulated,
      data
    });

  } catch (error) {

    // Expected input validation errors.
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        isSimulated: true,
        message: error.message
      });
    }

    // Unexpected server errors.
    console.error("Grant calculation controller error:", error);

    return res.status(500).json({
      success: false,
      isSimulated: true,
      message: "Internal server error while calculating grant application"
    });
  }
}

module.exports = {
  calculateGrantApplication
};

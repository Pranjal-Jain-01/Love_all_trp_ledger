
const { validateAndReleaseTransfer } = require("../services/transfer.service");

async function createTransfer(req, res) {
    try {
        const {
            sourceId,
            partnerId,
            purpose,
            amount
        } = req.body;

        const result = await validateAndReleaseTransfer({
            sourceId,
            partnerId,
            purpose,
            amount
        }, {
            userId: req.user.id,
            organisationId: req.user.organisationId,
        });

        return res.status(200).json({
            
            success: result.accepted,
            message: result.accepted
                ? "Transfer successfully validated and released"
                : "Transfer rejected by compliance validator",
            status: result.status,
            transfer: result.transfer,
            errors: result.errors
        });

    } catch (error) {

    if (error.statusCode === 403) {
        return res.status(403).json({
            success: false,
            code: error.code || "TRANSFER_FORBIDDEN",
            message: error.message
        });
    }

    const inputErrors = [
        "Source ID and Partner ID are required",
        "Invalid funding purpose",
        "A valid transfer amount is required",
        "Invalid transfer amount",
        "Transfer amount must be positive and have at most 2 decimal places"
    ];

    // Expected validation errors
    if (inputErrors.includes(error.message)) {
        return res.status(400).json({
            success: false,
            status: "REJECTED",
            message: error.message
        });
    }

    // Unexpected server errors
    console.error("Transfer controller error:", error);

    return res.status(500).json({
        success: false,
        message: "Internal server error while processing transfer"
    });
  }
}

module.exports = {
  createTransfer
};

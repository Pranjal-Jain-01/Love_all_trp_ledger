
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
        console.error("Transfer controller error:", error);

        const inputErrors = [
            "Source ID and Partner ID are required",
            "Invalid funding purpose",
            "A valid transfer amount is required",
            "Invalid transfer amount",
            "Transfer amount must be positive and have at most 2 decimal places"
        ];

        if (inputErrors.includes(error.message)) {
            return res.status(400).json({
                success: false,
                status: "REJECTED",
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error while processing transfer"
        });
    }
}

module.exports = {
    createTransfer
};

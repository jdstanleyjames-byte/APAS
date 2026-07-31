const errorHandler = (err, req, res, next) => {

    console.error("Unhandled request error:", err?.message || "unknown error");

    res.status(500).json({
        success: false,
        message: "Something went wrong"
    });

};

module.exports = errorHandler;

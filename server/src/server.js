require("./config/database");
const app = require("./app");

const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, () => {
    console.log(`🚀 APAS Server is running on http://localhost:${PORT}`);
});

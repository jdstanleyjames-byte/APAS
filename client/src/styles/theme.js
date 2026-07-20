import { createTheme } from "@mui/material/styles";

const theme = createTheme({

    palette: {

        primary: {
            main: "#1565C0"
        },

        secondary: {
            main: "#0D47A1"
        },

        background: {
            default: "#F5F7FA"
        }

    },

    shape: {
        borderRadius: 12
    },

    typography: {

        fontFamily: "Segoe UI, Roboto, Arial",

        h4: {
            fontWeight: 700
        },

        h5: {
            fontWeight: 700
        }

    }

});

export default theme;
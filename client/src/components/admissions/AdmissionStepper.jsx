import {
    Stepper,
    Step,
    StepLabel
} from "@mui/material";


const steps = [
    "Academic",
    "Student Details",
    "Parent Details",
    "Review"
];


function AdmissionStepper({
    activeStep
}) {

    return (

        <Stepper
            activeStep={activeStep}
            sx={{
                mb: 4
            }}
        >

            {steps.map((label) => (

                <Step
                    key={label}
                >

                    <StepLabel>
                        {label}
                    </StepLabel>

                </Step>

            ))}

        </Stepper>

    );

}


export default AdmissionStepper;
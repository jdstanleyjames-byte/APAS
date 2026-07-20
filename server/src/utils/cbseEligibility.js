const getRecommendedClass = (ageYears) => {

    switch (ageYears) {

        case 3:
            return "Pre-KG";

        case 4:
            return "LKG";

        case 5:
            return "UKG";

        case 6:
            return "Grade I";

        case 7:
            return "Grade II";

        case 8:
            return "Grade III";

        case 9:
            return "Grade IV";

        case 10:
            return "Grade V";

        default:
            return "Consult School";

    }

};

module.exports = {
    getRecommendedClass
};
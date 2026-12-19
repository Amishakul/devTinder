const validator = require("validator");


const validateSignUpData = (req) => {

    // destructing of the JS object
    const {firstName, lastName, emailId, password} = req.body


    if(!firstName || !lastName) {
        throw new Error("Name is not valid!");
    } else if (!validator.isEmail(emailId)){
        throw new Error ("Email is not valid!");
    } else if (!validator.isStrongPassword(password)) {
        throw new Error ("Please enter a strong password");
    }

    // else if(firstName.length<4 || firstName>50) {
    //     throw new Error("firstName should be 4-50 characters");
    // }

    
};

module.exports = {
    validateSignUpData,
};
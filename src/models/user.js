const mongoose = require('mongoose');
const validator = require("validator");

// schema is a function on top of mongoose.
// Here we are defining the schema of user. bascially what all information we are storing inside user collection.
// new keyword is not complusory to write.

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        minLength: 4,
        maxLength: 50, // not more than 50 characters
    },
    lastName: {
        type: String,
    },
    emailId: {
        type: String,
        lowercase: true,
        required: true,
        unique: true, 
        trim: true, 
        validate(value) {
            if (!validator.isEmail(value)){
                throw new Error("Invalid email address: " + value)
            }

        }     
    },
    password: {
        type: String,
        required: true,
        validate(value) {
            if (!validator.isStrongPassword(value)){
                throw new Error("Enter a Strong Password: " + value)
            }
        },   
    },
    age: {
        type: Number,
        min: 18,
    },
    gender: {
        type: String,
        validate(value) {
            if (!["male", "female", "others"].includes(value)) {
                throw new Error("Gender data is not valid");
            }
        },
    },
    photoUrl:{
        type: String,
        default: "https://geographyandyou.com/images/user-profile.png",
        validate(value) {
            if (!validator.isURL(value)){
                throw new Error("Invalid Photo URL: " + value);
            }
        },
    },
    about: {
        type: String,
        default: "This is a default about the user!"
    },
    skills: {
        type: [String], // array of string
    },

}, 
    {
    timestamps: true,
    }

);

// creating model
// const User = mongoose.model("User", userSchema);

// module.exports = User;

module.exports = mongoose.model("User", userSchema);

// Model is the class and we will create new instances from this class. Like if we add new users in this user model, that is known as creating new instances from this class.
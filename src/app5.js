const express = require("express");
const connectDB = require("./config/database");
const User = require("./models/user");
const {validateSignUpData} = require("./utils/validation");
const bcrypt = require("bcrypt");
// we should first connect to database and then do app.listen. app.listen means you are starting your server, so before listening to any incoming request or starting your server establish the database connection.

// create a server using express
const app = express();

// reading the json object request and converting it into javascript object. This is a middleware.

app.use(express.json());

// creating /signup route/endpoint/api

 app.post("/signup", async (req, res) => {
    // console.log(req.body); // this is the req which postman has sent us and our server have recived it. express has converted this in object for us to use. Now, i want to read the data which is present at the body of this request api (req).


    // const userObj = {
    //     firstname : "Amisha",
    //     lastname: "Kulkarni",
    //     emailId: "akshay@saini.com",
    //     password: "akshay@123"
    // }

    try {
    // Validation of the data
    validateSignUpData(req);

    const { firstName, lastName, emailId, password } = req.body

    // Encrypt the password

    const passwordHash = await bcrypt.hash(password, 10);
    console.log(passwordHash);

    // creating a new user with the above data. Creating a new instance of a User model. (creating a object)


    // I can create instance of the user model from the data received from this api. that is from this api request body, from the postman. 

    // const user = new User(req.body);

    // creating a new instance from User model/class by giving these fields, so any new field request other than this sent by the user will get ignore.
     
    const user = new User({
        firstName,
        lastName,
        emailId,
        password: passwordHash,
    });

    await user.save(); // data save on to the database. A document gets created.
    res.send("User Added successfully!")
    } catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }

    // create new instance of our model User, add this database to that model, and then we will save that instance.

    // creating a new user with the above data. Creating a new instance of a User model. (creating a object)

    // const user = new User(userObj); another way of creating an instance from User model

});



app.post("/login", async (req, res) => {
    try{
        const { emailId, password } = req.body;


        // first we will check whether the emailId entered by the user is present in the database or not.

        const user = await User.findOne({emailId: emailId});
        if (!user) {
            throw new Error("Invalid credentials");
        }

        // password is the password from req.body. And user.password is the hash value of the password saved in the database during signing up the user.

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if(isPasswordValid) {
            res.send("Login Successful!!!");
        } else {
            throw new Error("Invalid credentials");
        }
    } catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
});



// Get user by email.

app.get("/user", async (req, res) => {
    // get the emailid from the user which the user wants from the body of the api request done by the user and sent to our server.
    const userEmail = req.body.emailId; // this email id the user wants and will request to us so we will get this email id from the api get /user request body.

    try {
        const user = await User.findOne({emailId: userEmail});
        // it return only one object (collection) if there are two duplicate entries present in the database. It returns the oldest document present among duplicate documents.
        if (!user) {
            res.status(404).send("User not found")
        } else {
            res.send(user); 
        }


        //const users = await User.find({emailId: userEmail}) // It sends back the response as array of objects.
        // if(users.length === 0) {
        //     res.status(404).send("User not found");
        // } else {
        //     res.send(users) // send the response (data) back to the user from the database.
        // }
    } catch (err) {
        res.status(400).send("Something went wrong");
    }
});


// Feed API - GET /feed - get all the users from the database
app.get("/feed", async(req, res) => {
    try {
    const users = await User.find({}); // it returns all the documents.
    res.send(users);
    } catch (err) {
        res.respond(400).send("Something went wrong")
    }

});


// delete a user from the database
app.delete("/user", async(req, res) => {
    const userId = req.body.userId;
    try {
    // const user = await User.findByIdAndDelete({ _id : userId})

    const user = await User.findByIdAndDelete(userId);

    res.send("User deleted successfully")
    } catch (err) {
        res.status(400).send("Something went wrong");
    }
});


// Update data of the user
app.patch("/user/:userId", async (req, res) => {
    const userId = req.params?.userId; // this is the req of user of containing user id. 
    // get the userId from the url of the api from the postman.

    const data = req.body; // this is the req of the user containing the whole json object, id, name, emailId. 
    
    // get this informaton from the req.body of the postman.
    
    // console.log(data);

    try {

        const ALLOWED_UPDATES = [
        "photoUrl", "about", "gender", "age", "skills"]

        const isUpdateAllowed = Object.keys(data).every((k) => ALLOWED_UPDATES.includes(k));

        if (!isUpdateAllowed) {
            throw new Error("update not allowed");
        }

        if (data?.skills.length > 10) {
            throw new Error("Skills cannot be more than 10")
        }

        const user = await User.findByIdAndUpdate({ _id: userId }, data, {returnDocument: "before", runValidators: true});
        console.log(user);

        res.send("User updated sucessfully")
    } catch (err) {
        res.status(400).send("UPDATE FAILED:" + err.message);
    }
});



connectDB().then(() => {
    console.log("Database connection established...")
    app.listen(7777, () => {
    console.log("Server is sucessfully listening on port 7777...");
});
})
.catch((err) => {
    console.error("Database cannot be connected")

});


// Shared helpers. Loaded as a plain script before the page scripts,
// so everything declared here is available to them.
// Registion functionality - code refactoring
// import { activeUser } from "./profile.js";

class User {
    constructor (userName, email, password, phoneNumber) {
        this.userName = userName;
        this.email = email;
        this.password = password;
        this.phoneNumber = phoneNumber;
        this.login = false;
        this.paid = false;
    }

    signUp(user) {
        localStorage.setItem(this.userName, JSON.stringify(user));
        location.href = './login.html'
    }

    logIn(login, ) {
        if (username == this.userName && password == this.password) {
            this.login = true;
            location.href = './home.html';
        }
        else {
            return this.logIn;    
        }
    }
}
function logout() {
    let user = activeUser();
    if (user == 1) {
        location.href = './login.html'
    }
    else {
        user.login = false;
        localStorage.setItem(user.userName, user);
        location.href = './login.html'
    }
}


// messages
let messages = [
    'No spaces allowed, use underscore instead',
    'incorrect password or email',
    'invalid email address',
    'username must start with @ character',
    'password must be up to 8 characters',
    'This username is available',
    'This username is not available'
]

// get all users from db
let allUsers = {};
let allUserNames = [];
let allEmails = [];

for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    allUsers[key] = value;
    allUserNames[i] = key;
}
for ( let i = 0; i < allUserNames.length; i++) {
    // let know = JSON.parse(allUsers[allUserNames[i]]);
    // allEmails[i] = know.email
    if (allUsers[allUserNames[i]] != 'INFO' && allUsers[allUserNames[i]] != 'return'){
        let know = JSON.parse(allUsers[allUserNames[i]]);
        allEmails[i] = know.email
    }
}
function checkPassword(password1, password2) {
    if (password1.length < 8) {
        return 2;
    }
    else if (password1 == password2) {
        return 0;
    }
    else {
        return 1;
    }
}
function findUser(email) {
    for (let i = 0; i < allUserNames.length; i++) {
        if (allUsers[allUserNames[i]] != 'INFO' && allUsers[allUserNames[i]] != 'return') {
            let know = JSON.parse(allUsers[allUserNames[i]]);
            if (know.email == email){
            return allUserNames[i];
        }
        }
    }
    return 1;
}
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  